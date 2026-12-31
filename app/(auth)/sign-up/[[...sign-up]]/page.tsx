import type { Metadata } from "next";

import AuthShell from "@/components/auth/AuthShell";
import { SignUpForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Create your account" };

const Page = () => (
  <AuthShell
    canvas="blank"
    title="It starts with a blank page."
    description="Write one thought down. Give it a page of its own, then let the rest grow around it."
  >
    <SignUpForm />
  </AuthShell>
);

export default Page;
