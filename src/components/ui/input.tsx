import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex min-h-12 w-full rounded-lg border border-[#c5d4ce] bg-white px-4 py-2.5 text-base text-[#14211d] placeholder:text-[#748780] focus-visible:border-[#006a4e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006a4e]/25 disabled:cursor-not-allowed disabled:opacity-60",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
