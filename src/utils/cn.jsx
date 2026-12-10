// cn: joins class names and skips empty values.
export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
