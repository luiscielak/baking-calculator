import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[2px] border border-transparent font-medium whitespace-nowrap transition-[transform,background-color,border-color] duration-150 select-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--ring)] disabled:pointer-events-none disabled:opacity-40 active:scale-[0.975] motion-reduce:transform-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[var(--primary-hover)]",
        accent: "bg-[var(--brand)] text-[var(--brand-foreground)] hover:bg-[var(--brand-hover)]",
        secondary: "border-[var(--border-strong)] bg-muted text-foreground hover:bg-[var(--hairline)]",
        outline: "border-[var(--input)] bg-transparent hover:bg-muted",
        ghost: "hover:bg-muted",
        destructive:
          "border-destructive text-destructive hover:bg-[var(--destructive-bg)] focus-visible:outline-[var(--destructive)]",
        link: "rounded-[2px] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 px-5 text-[15px]",
        sm: "min-h-9 px-3.5 text-sm",
        lg: "min-h-12 px-6 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  nativeButton,
  render,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      nativeButton={nativeButton ?? render == null}
      render={render}
      {...props}
    />
  );
}

export { Button, buttonVariants };
