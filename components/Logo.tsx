import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

type BrandLockupProps = {
  compact?: boolean;
  className?: string;
  wordmarkClassName?: string;
};

export function BrandLockup({
  compact = false,
  className,
  wordmarkClassName,
}: BrandLockupProps) {
  const wordmarkWidth = compact ? 128 : 148;
  const wordmarkHeight = compact ? 72 : 83;

  return (
    <span
      className={cn("inline-flex items-center min-w-0", className)}
      aria-hidden="true"
    >
      <Image
        src="/assets/images/staxis-logo-red.svg"
        alt=""
        width={wordmarkWidth}
        height={wordmarkHeight}
        className={cn("shrink-0 object-contain", wordmarkClassName)}
        style={{ width: wordmarkWidth, height: "auto" }}
      />
    </span>
  );
}

export function Logo({
  href = "/",
  compact = false,
  className,
  wordmarkClassName,
  label = "STAXIS by ZDT",
}: BrandLockupProps & {
  href?: string;
  label?: string;
}) {
  return (
    <Link href={href} className={cn("flex items-center", className)} aria-label={label}>
      <BrandLockup compact={compact} wordmarkClassName={wordmarkClassName} />
    </Link>
  );
}

export function SmallLogo(props: BrandLockupProps & { href?: string; label?: string }) {
  return <Logo {...props} compact />;
}
