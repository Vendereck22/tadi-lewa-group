import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function InlineLink({ className, ...props }: React.ComponentProps<"a">) {
  return (
    <Button
      asChild
      variant="link"
      className={cn(
        "h-auto justify-start p-0 text-[length:inherit] font-[inherit] whitespace-normal text-inherit has-[>svg]:px-0",
        className,
      )}
    >
      <a {...props} />
    </Button>
  );
}
