import { Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BadgeMeta } from "@/lib/constants/labels";

export function StatusBadge({
  meta,
  className,
}: {
  meta: BadgeMeta;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold whitespace-nowrap",
        meta.className,
        className
      )}
    >
      {meta.labelBn}
    </span>
  );
}

export function PlaceholderBanner({ text }: { text?: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-[#f5d599] bg-[#fff9ec] px-4 py-3 text-sm text-[#754600]">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p>
        {text ??
          "নমুনা তথ্য: ইউনিয়ন পরিষদ কার্যালয় থেকে যাচাই শেষে চূড়ান্ত তথ্য ও সরকারি ফি হালনাগাদ করা হবে।"}
      </p>
    </div>
  );
}

export function InfoDisclaimer({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-[#dce5e1] bg-[#f1f6f4] px-4 py-3 text-sm text-[#354842]">
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#006a4e]" aria-hidden="true" />
      <p>{text}</p>
    </div>
  );
}
