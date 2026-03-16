import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

export const Logo = ({
  type = "white",
  size = "h-12",
}: {
  type?: "white" | "red" | "black";
  size?: string;
}) => {
  return (
    <Link href="/" className={cn("flex items-center space-x-2")}>
      <Image
        src={
          type === "red"
            ? "/assets/images/staxis-logo-red.png"
            : type === "black"
              ? "/assets/images/staxis-logo-black.svg"
              : "/assets/images/staxis-logo-white.png"
        }
        alt="Zionstand"
        width={1000}
        height={1000}
        className={cn(size, "w-auto object-contain")}
        priority
      />
    </Link>
  );
};

export const SmallLogo = ({
  type = "white",
  size = "h-12 md:h-16",
}: {
  type?: "white" | "red";
  size?: string;
}) => {
  return (
    <Link href="/" className={cn("flex items-center space-x-2")}>
      <Image
        src={
          type === "red"
            ? "/assets/images/logo-red.png"
            : "/assets/images/small-logo.png"
        }
        alt="Zionstand"
        width={1000}
        height={1000}
        className={cn(size, "w-auto object-contain")}
        priority
      />
    </Link>
  );
};
