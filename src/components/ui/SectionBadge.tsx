type SectionBadgeProps = {
  children: React.ReactNode;
  variant?: "outline" | "solid";
  className?: string;
};

export default function SectionBadge({
  children,
  variant = "outline",
  className = "",
}: SectionBadgeProps) {
  const variantClasses =
    variant === "outline"
      ? "border border-secondary-700 bg-white text-secondary-700"
      : "brand-gradient text-white";

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-medium tracking-wide whitespace-nowrap ${variantClasses} ${className}`}
    >
      {children}
    </span>
  );
}
