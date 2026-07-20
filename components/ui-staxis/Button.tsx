import Link from "next/link";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";

/**
 * STAXIS button. Renders the design system's `.btn` classes (see DESIGN.md §5).
 * Polymorphic: an internal Link (`href`), an external/anchor link (`href` +
 * `external`), or a real button (`onClick`, `type`).
 */
type Variant = "primary" | "ghost";
type Size = "sm" | "md" | "lg";

type CommonProps = {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  onDark?: boolean;
  block?: boolean;
  arrow?: boolean;
  className?: string;
};

function classes({
  variant = "primary",
  size = "md",
  onDark,
  block,
  className,
}: CommonProps) {
  return [
    "btn",
    `btn-${variant}`,
    variant === "ghost" && onDark ? "on-dark" : "",
    size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "",
    block ? "btn-block" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

type LinkProps = CommonProps & {
  href: string;
  external?: boolean;
  onClick?: () => void;
};
type ButtonProps = CommonProps & {
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};

export function Button(props: LinkProps | ButtonProps) {
  const body = (
    <>
      {props.children}
      {props.arrow && <ArrowIcon />}
    </>
  );
  const cls = classes(props);

  if ("href" in props) {
    if (props.external || props.href.startsWith("#")) {
      return (
        <a href={props.href} className={cls} onClick={props.onClick}>
          {body}
        </a>
      );
    }
    return (
      <Link href={props.href} className={cls} onClick={props.onClick}>
        {body}
      </Link>
    );
  }

  return (
    <button
      className={cls}
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
    >
      {body}
    </button>
  );
}
