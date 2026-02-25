import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

export const Logo = ({
  type = "white",
  size = "h-12 md:h-16",
}: {
  type?: "white" | "green";
  size?: string;
}) => {
  return (
    <Link href="/" className={cn("flex items-center space-x-2")}>
      <Image
        src={
          type === "green"
            ? "/assets/images/logo-green.png"
            : "/assets/images/logo.png"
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
  type?: "white" | "green";
  size?: string;
}) => {
  return (
    <Link href="/" className={cn("flex items-center space-x-2")}>
      <Image
        src={
          type === "green"
            ? "/assets/images/logo-green.png"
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
