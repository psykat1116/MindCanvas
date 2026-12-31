import Link from "next/link";

import Logo from "@/components/marketing/Logo";
import CanvasScene from "@/components/CanvasScene";
import ThemeToggle from "@/components/ThemeToggle";

interface AuthShellProps {
  canvas: "filled" | "blank";
  title: string;
  description: string;
  children: React.ReactNode;
}

const AuthShell = ({ canvas, title, description, children }: AuthShellProps) => (
  <div className="grid min-h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
    <div className="flex min-h-dvh flex-col px-6 py-5 sm:px-10">
      <header className="flex items-center justify-between">
        <Link href="/" className="rounded-md">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-[380px] animate-rise flex-1 flex-col justify-center py-12">
        {children}
      </main>
    </div>

    <aside className="canvas-dots relative hidden flex-col items-center justify-center gap-12 overflow-hidden border-l bg-sidebar p-10 lg:flex [@media(max-height:820px)]:[&>*]:[zoom:0.78]">
      <CanvasScene layout="tall" state={canvas} />
      <div className="w-[460px] max-w-full">
        <p className="text-xl font-medium tracking-tight">{title}</p>
        <p className="mt-1.5 max-w-[42ch] text-[15px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
    </aside>
  </div>
);

export default AuthShell;
