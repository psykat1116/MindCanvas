"use client";
import { SignIn, SignUp } from "@clerk/react";

import AuthSkeleton from "@/components/auth/AuthSkeleton";
import { authPageAppearance } from "@/lib/clerkAppearance";

export const SignInForm = () => (
  <SignIn
    path="/sign-in"
    signUpUrl="/sign-up"
    appearance={authPageAppearance}
    fallback={<AuthSkeleton />}
  />
);

export const SignUpForm = () => (
  <SignUp
    path="/sign-up"
    signInUrl="/sign-in"
    appearance={authPageAppearance}
    fallback={<AuthSkeleton />}
  />
);
