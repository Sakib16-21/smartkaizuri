import * as React from "react";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("block text-base font-medium text-[#14211d]", className)}
    {...props}
  />
));
Label.displayName = "Label";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#dce5e1] bg-white p-6 shadow-xs",
        className
      )}
      {...props}
    />
  );
}
