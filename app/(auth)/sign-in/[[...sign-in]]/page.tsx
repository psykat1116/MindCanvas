import type { Metadata } from "next";

import AuthShell from "@/components/auth/AuthShell";
import { SignInForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Sign in" };

const Page = () => (
  <AuthShell
    canvas="filled"
    title="Right where you left it."
    description="Your pages, and the pages inside them, are waiting on the canvas."
  >
    <SignInForm />
  </AuthShell>
);

export default Page;
