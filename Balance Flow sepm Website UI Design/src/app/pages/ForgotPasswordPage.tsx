import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Mail, Shield, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface ForgotPasswordPageProps {
  onNavigate: (page: string) => void;
}

export function ForgotPasswordPage({ onNavigate }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { resetPassword } = useAuth();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    if (!email) {
      setError('Please enter your email address');
      setLoading(false);
      return;
    }

    try {
      await resetPassword(email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex bg-background">
      {/* Left Panel - Keeping it consistent with Login/Signup */}
      <div className="hidden lg:flex w-1/2 relative bg-gradient-to-br from-indigo-900 via-slate-900 to-black text-white p-12 flex-col justify-between overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/20 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-500/20 blur-[120px] rounded-full mix-blend-screen" />
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-indigo-500/20 p-2 rounded-xl backdrop-blur-md border border-indigo-500/30">
            <Shield className="size-8 text-indigo-400" />
          </div>
          <span className="text-2xl font-bold tracking-tight">Balance Flow</span>
        </div>

        <div className="relative z-10 max-w-lg mb-12">
          <h2 className="text-4xl font-semibold leading-tight mb-6">
            Recover your access. <br />
            <span className="text-indigo-400 font-light">Stay on track.</span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Don't let a forgotten password disrupt your flow. We'll help you get back into your account securely.
          </p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 relative">
        <div className="w-full max-w-[420px] space-y-8">
          <div className="text-center lg:text-left">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">Forgot Password</h1>
            <p className="text-muted-foreground">Enter your email and we'll send you a link to reset your password</p>
          </div>

          {!success ? (
            <form onSubmit={handleResetPassword} className="space-y-6">
              {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="size-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium leading-relaxed">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-5 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="pl-11 h-12 rounded-xl bg-muted/40 border-muted-foreground/20 focus-visible:ring-indigo-500 transition-all"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 text-base font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25 transition-all" 
                disabled={loading}
              >
                {loading ? "Sending link..." : "Send Reset Link"}
              </Button>
            </form>
          ) : (
            <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-2xl text-center space-y-4 animate-in zoom-in-95 duration-300">
              <div className="inline-flex items-center justify-center size-16 rounded-full bg-indigo-100 text-indigo-600 mb-2">
                <CheckCircle2 className="size-8" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900">Check your email</h3>
              <p className="text-slate-600 leading-relaxed">
                We've sent a password reset link to <span className="font-semibold text-slate-900">{email}</span>. 
                Please check your inbox and follow the instructions.
              </p>
              <Button 
                variant="outline"
                className="w-full mt-4 h-12 border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                onClick={() => onNavigate('login')}
              >
                Return to Sign In
              </Button>
            </div>
          )}

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => onNavigate("login")}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-indigo-500 transition-colors group"
              disabled={loading}
            >
              <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">Back to Sign In</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
