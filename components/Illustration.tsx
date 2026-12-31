import Image from "next/image";

import { cn } from "@/lib/utils";

interface IllustrationProps {
  name: "Documents" | "Empty" | "Error" | "Reading";
  className?: string;
}

/** A decorative ink drawing. Dark mode flips it to white on black. */
const Illustration = ({ name, className }: IllustrationProps) => (
  <Image
    src={`/${name}.png`}
    alt=""
    // The size on screen at most; phones and sharp screens get their own
    width={380}
    height={285}
    className={cn("dark:invert", className)}
  />
);

export default Illustration;
