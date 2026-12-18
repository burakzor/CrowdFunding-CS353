/** Joins truthy class names. Use instead of building class strings dynamically (R-5.5). */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}
