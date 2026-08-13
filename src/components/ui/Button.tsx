import type { AnchorHTMLAttributes, ReactNode } from "react";
import HashScrollLink from "@/components/ui/HashScrollLink";

type ButtonVariant = "primary" | "solid" | "outline";

type BaseProps = {
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
};

type ButtonProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & {
    href: string;
  };

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "brand-gradient text-white shadow-[-2px_4px_2px_rgba(0,0,0,0.25)] hover:brightness-105",
  solid: "bg-primary-700 text-white shadow-[0px_4px_2px_rgba(0,0,0,0.25)] hover:bg-primary-500",
  outline:
    "border-2 border-secondary-700 text-secondary-700 bg-white hover:bg-secondary-700 hover:text-white",
};

export default function Button({
  href,
  variant = "primary",
  children,
  className = "",
  ...rest
}: ButtonProps) {
  return (
    <HashScrollLink
      href={href}
      className={`inline-flex items-center justify-center rounded-full px-10 py-3 font-heading text-base font-bold whitespace-nowrap transition-all duration-200 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </HashScrollLink>
  );
}
