'use client';

import { useState } from 'react';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from './ui/skeleton';
import { signInAnonymously, GoogleAuthProvider, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { User, LogIn, LogOut, Ghost, Loader2 } from 'lucide-react';

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        <path d="M1 1h22v22H1z" fill="none"/>
    </svg>
);


export default function AuthButton() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const updateUserDocument = async (user: FirebaseUser) => {
    if (!firestore || !user) return;
    const userRef = doc(firestore, 'users', user.uid);
    try {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        lastSignInTime: serverTimestamp(),
      }, { merge: true });
    } catch (error) {
      console.error("Error creating/updating user document:", error);
      toast({
        variant: "destructive",
        title: "Database Error",
        description: "Could not save user information.",
      });
    }
  };

  const handleSignInWithGoogle = async () => {
    if (!auth || isSigningIn) return;
    const provider = new GoogleAuthProvider();
    setIsSigningIn(true);
    try {
      const result = await signInWithPopup(auth, provider);
      await updateUserDocument(result.user);
      toast({ title: 'Signed in with Google' });
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        // User intentionally closed the popup, so we don't show an error.
      } else if (error.code === 'auth/operation-not-allowed') {
        toast({
          variant: 'destructive',
          title: 'Google Sign-In Error',
          description: 'Google Sign-In is not enabled in the Firebase Console.',
        });
      }
      else {
        console.error('Error signing in with Google:', error);
        toast({
          variant: 'destructive',
          title: 'Google Sign-In Error',
          description: error.message,
        });
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleAnonymousSignIn = async () => {
    if (!auth || isSigningIn) return;
    setIsSigningIn(true);
    try {
      await signInAnonymously(auth);
      toast({ title: 'Signed in anonymously' });
    } catch (error: any) {
      if (error.code === 'auth/operation-not-allowed') {
        toast({
          variant: 'destructive',
          title: 'Anonymous Sign-In Error',
          description: 'Anonymous Sign-In is not enabled in the Firebase Console.',
        });
      } else {
        console.error('Error signing in anonymously:', error);
        toast({
          variant: 'destructive',
          title: 'Anonymous Sign-In Error',
          description: 'Could not sign in anonymously.',
        });
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({ title: 'Signed out' });
    } catch (error: any) {
      console.error('Error signing out:', error);
      toast({
        variant: 'destructive',
        title: 'Sign-Out Error',
        description: 'Could not sign out.',
      });
    }
  };

  if (isUserLoading) {
    return <Skeleton className="h-10 w-10 rounded-full" />;
  }

  if (isSigningIn) {
    return (
        <Button variant="outline" size="sm" disabled>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Signing in...
        </Button>
    )
  }

  if (!user) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" disabled={isSigningIn}>
            <LogIn className="mr-2 h-4 w-4" />
            Login
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Sign In</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSignInWithGoogle} disabled={isSigningIn}>
            <GoogleIcon />
            Sign in with Google
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleAnonymousSignIn} disabled={isSigningIn}>
            <Ghost className="mr-2 h-4 w-4" />
            Continue Anonymously
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            {user.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
            <AvatarFallback>
              {user.isAnonymous ? <Ghost /> : <User />}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {user.displayName || (user.isAnonymous ? 'Anonymous User' : 'User')}
            </p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
