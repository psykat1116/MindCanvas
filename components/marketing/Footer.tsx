import Logo from "@/components/marketing/Logo";

const Footer = () => (
  <footer className="border-t">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8">
      <Logo />
      <a
        target="_blank"
        rel="noreferrer"
        href="https://github.com/psykat1116/MindCanvas"
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        View on GitHub
      </a>
    </div>
  </footer>
);

export default Footer;
