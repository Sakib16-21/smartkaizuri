import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006a4e] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "bg-[#006a4e] text-white hover:bg-[#00523c]",
        outline:
          "border border-[#c5d4ce] bg-white text-[#14211d] hover:bg-[#eef4f1]",
        ghost: "text-[#14211d] hover:bg-[#eef4f1]",
        danger: "bg-[#c8102e] text-white hover:bg-[#a50d26]",
      },
      size: {
        default: "min-h-12 px-5 py-2.5",
        sm: "min-h-10 px-4 py-2 text-sm",
        lg: "min-h-14 px-6 py-3 text-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";
