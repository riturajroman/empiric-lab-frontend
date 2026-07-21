export type BreadcrumbItem = {
  id: string;
  label: string;
  href?: string;
  /** When true (or id is "home"), renders a home icon before the label */
  isHome?: boolean;
};
