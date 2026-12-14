import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../firebase/firebaseConfig';
import { Loader2 } from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'Student' | 'Researcher';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, role: 'Student' | 'Researcher') => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resendVerification: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (!firebaseUser.emailVerified) {
          // Do not sign out so they can resend verification, but block access to the app
          setUser(null);
          setLoading(false);
          return;
        }

        // Fetch user data from firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as Omit<User, 'id'>;
            setUser({
              ...userData,
              id: firebaseUser.uid,
              email: firebaseUser.email || userData.email,
            });
          } else {
            // User exists in Auth but not in Firestore yet 
            // We recreate a valid user object to prevent the user from being logged out
            const fallbackUser = {
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: (firebaseUser.email || 'User').split('@')[0],
              role: 'Student' as const,
            };
            setUser(fallbackUser);
            
            // Auto-heal the database document invisibly
            setDoc(doc(db, 'users', firebaseUser.uid), {
               email: firebaseUser.email,
               name: fallbackUser.name,
               role: 'Student',
               createdAt: serverTimestamp(),
            }, { merge: true }).catch(console.error);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      if (!userCredential.user.emailVerified) {
        setUser(null);
        throw new Error("Please verify your email before logging in");
      }

      // Optimistic update for instant navigation
      setUser({
        id: userCredential.user.uid,
        email: email,
        name: email.split('@')[0], 
        role: 'Student'
      });
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.code === 'auth/invalid-credential') {
        throw new Error("Invalid email or password");
      }
      throw error;
    }
  };

  const signup = async (email: string, password: string, name: string, role: 'Student' | 'Researcher'): Promise<void> => {
    return new Promise(async (resolve, reject) => {
      // REQUIREMENT: Do NOT keep loading forever (max 10 sec)
      const timeoutId = setTimeout(() => {
        reject(new Error("Network timeout. Firebase is taking too long to respond. Ensure your Firestore database is created in the Firebase console."));
      }, 10000);

      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

        const newUser = {
          name,
          email,
          role,
          createdAt: serverTimestamp(),
        };

        // Fire and forget Firestore save so it doesn't indefinitely hang auth flow if Firestore isn't provisioned
        setDoc(doc(db, 'users', firebaseUser.uid), newUser).catch(e => console.error("Firestore error:", e));
        
        // Send Native Firebase Email Verification
        await sendEmailVerification(firebaseUser);
        
        clearTimeout(timeoutId);
        resolve(true);
      } catch (error: any) {
        clearTimeout(timeoutId);
        console.error("Signup error:", error);
        reject(error); 
      }
    });
  };

  const loginWithGoogle = async (): Promise<void> => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;

      // Only allow Google login if Firestore user doc already exists
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        await signOut(auth);
        throw new Error("No account found for this Google user. Please sign up first with email & password.");
      }

      const userData = userDoc.data() as Omit<User, 'id'>;

      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email || userData.email,
        name: userData.name || firebaseUser.displayName || (firebaseUser.email || 'User').split('@')[0],
        role: userData.role,
      });
    } catch (error: any) {
      console.error("Google login error:", error);
      if (error?.code === 'auth/popup-closed-by-user') {
        throw new Error("Google sign-in was cancelled.");
      }
      throw error;
    }
  };

  const resetPassword = async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      console.error("Password reset error:", error);
      if (error.code === 'auth/user-not-found') {
        throw new Error("No account found with this email");
      }
      throw error;
    }
  };

  const resendVerification = async (): Promise<void> => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    } else {
      throw new Error("Session lost. Please try logging in again first.");
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">
        <Loader2 className="size-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-sm font-medium text-muted-foreground animate-pulse">Starting Balance Flow...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        loginWithGoogle,
        resendVerification,
        resetPassword,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}