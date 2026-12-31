import LogoMark from "@/components/LogoMark";

const Logo = () => (
  <span className="flex items-center gap-x-2">
    <LogoMark className="h-7 w-7" />
    <span className="text-[17px] font-semibold tracking-tight">MindCanvas</span>
  </span>
);

export default Logo;
