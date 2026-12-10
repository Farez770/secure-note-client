// Section: adds vertical spacing and a shared wrapper to page sections.
import Container from "@/components/ui/Container";
import { cn } from "@/utils/cn";

export default function Section({
  id,
  className,
  containerClassName,
  children,
}) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-20 py-10 sm:py-12 lg:py-14", className)}
    >
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
