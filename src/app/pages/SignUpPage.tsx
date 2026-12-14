import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Lock, Mail, User, AlertCircle, Shield, ArrowRight, CheckCircle, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { auth } from '../../firebase/firebaseConfig';
import { sendEmailVerification } from 'firebase/auth';

interface SignUpPageProps {
  onNavigate: (page: string) => void;
}

export function SignUpPage({ onNavigate }: SignUpPageProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'Student' | 'Researcher'>('Student');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Verification sent state
  const [verificationSent, setVerificationSent] = useState(false);

  const { signup } = useAuth();

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !name || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    
    try {
      // Attempt standard Firebase Email/Password signup + Magic Link
      await signup(email, password, name, role);
      setVerificationSent(true);
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email already in use. Please sign in or use a different email.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Invalid email address format.');
      } else if (err.code === 'auth/weak-password') {
        setError('Weak password. Please use at least 6 characters.');
      } else {
        setError(err.message || 'An error occurred during signup. Please check your network and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (auth.currentUser) {
        await sendEmailVerification(auth.currentUser);
        setSuccess('Verification email resent! Check your inbox and spam folder.');
      } else {
        setError("User session lost. Please reload the page and sign up again.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to resend the verification email. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (auth.currentUser) {
        await auth.currentUser.reload();
        if (auth.currentUser.emailVerified) {
          setSuccess("Email successfully verified! Redirecting to login...");
          setTimeout(() => {
            auth.signOut().then(() => {
              onNavigate('login');
            });
          }, 1500);
        } else {
          setError("Email not verified yet. Please click the link in your email and try again.");
        }
      } else {
        setError("User session lost. Please sign in.");
      }
    } catch (err: any) {
      setError(err.message || "Network error while checking verification status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex bg-background">
      {/* Left Panel - Branding (Hidden on small screens) */}
      <div className="hidden lg:flex w-1/2 relative bg-gradient-to-br from-slate-900 via-indigo-950 to-black text-white p-12 flex-col justify-between overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/20 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-purple-500/20 blur-[120px] rounded-full mix-blend-screen" />
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-indigo-500/20 p-2 rounded-xl backdrop-blur-md border border-indigo-500/30">
            <Shield className="size-8 text-indigo-400" />
          </div>
          <span className="text-2xl font-bold tracking-tight">Balance Flow</span>
        </div>

        <div className="relative z-10 max-w-lg mb-12">
          <h2 className="text-4xl font-semibold leading-tight mb-6">
            Start your journey to <br />
            <span className="text-indigo-400 font-light">better mental health.</span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Create an account today to access powerful tools for tracking your tasks, analyzing burnout risks, and maintaining your wellbeing.
          </p>
        </div>
      </div>

      {/* Right Panel - Signup Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 relative overflow-y-auto">
        <div className="w-full max-w-[420px] space-y-8 my-auto">
          <div className="text-center lg:text-left">
            {!verificationSent ? (
              <>
                <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">Create Account</h1>
                <p className="text-muted-foreground">Sign up to get started with Balance Flow</p>
              </>
            ) : (
              <>
                <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">Verify Email</h1>
                <p className="text-muted-foreground">We sent a secure link to your inbox</p>
              </>
            )}
          </div>

          {!verificationSent ? (
            <form onSubmit={handleCreateAccount} className="space-y-6">
              {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="size-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium leading-relaxed">{error}</p>
                </div>
              )}

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-5 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
                    <Input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="pl-11 h-12 rounded-xl bg-muted/40 border-muted-foreground/20 focus-visible:ring-indigo-500 transition-all"
                      disabled={loading}
                      autoComplete="name"
                    />
                  </div>
                </div>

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

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-5 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      className="pl-11 pr-11 h-12 rounded-xl bg-muted/40 border-muted-foreground/20 focus-visible:ring-indigo-500 transition-all"
                      disabled={loading}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-indigo-500 transition-colors focus:outline-none"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role" className="text-sm font-medium">Account Role</Label>
                  <Select value={role} onValueChange={(value) => setRole(value as 'Student' | 'Researcher')} disabled={loading}>
                    <SelectTrigger className="mt-2 h-12 rounded-xl bg-muted/40 border-muted-foreground/20 focus:ring-indigo-500 transition-all">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Student">Student</SelectItem>
                      <SelectItem value="Researcher">Researcher</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 text-base font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25 transition-all group" 
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating Account...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign Up & Verify Email
                    <Mail className="size-4 opacity-70 transition-transform" />
                  </span>
                )}
              </Button>
            </form>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
                  <CheckCircle className="w-7 h-7 text-indigo-600" />
                </div>
                <h3 className="text-xl font-medium text-foreground mb-2">Check Your Email</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Verification email sent. Please check your inbox or spam folder and verify your account before logging in.<br/><br/>
                  <span className="font-semibold text-foreground">{email}</span>
                </p>
              </div>

              {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl flex items-start gap-3 mt-4 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="size-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium leading-relaxed">{error}</p>
                </div>
              )}

              {success && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-xl flex items-start gap-3 mt-4 animate-in fade-in slide-in-from-top-2">
                  <CheckCircle className="size-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium leading-relaxed">{success}</p>
                </div>
              )}

              <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-4 py-3 rounded-xl flex items-start gap-3 mt-4">
                <Shield className="size-5 shrink-0 mt-0.5" />
                <p className="text-sm font-medium leading-relaxed">Check your spam folder if you don't see the email.</p>
              </div>

              <div className="pt-4 space-y-3">
                <Button 
                  onClick={handleCheckVerification}
                  disabled={loading}
                  className="w-full h-12 text-base font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25 transition-all group"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Checking...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      I have verified
                      <ArrowRight className="size-4 opacity-70 group-hover:translate-x-1 transition-transform" />
                    </span>
                  )}
                </Button>

                <Button 
                  onClick={handleResendEmail}
                  disabled={loading}
                  variant="outline"
                  className="w-full h-12 text-base font-medium rounded-xl border-border bg-transparent hover:bg-muted/50 transition-all group"
                >
                  <span className="flex items-center justify-center gap-2">
                    Resend Email
                    <RefreshCw className={`size-4 opacity-70 ${loading ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-500"}`} />
                  </span>
                </Button>
              </div>
            </div>
          )}

          <div className="text-center text-sm mt-8 border-t border-border pt-6">
            <span className="text-muted-foreground">Already have an account? </span>
            <button
              type="button"
              onClick={() => onNavigate("login")}
              className="text-indigo-500 font-semibold hover:text-indigo-600 transition-colors ml-1"
              disabled={loading}
            >
              Sign in here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
