
"use client";

import { cn } from "@/lib/utils";

export function FocusIndicator({ isFocusing }: { isFocusing: boolean }) {
  const bracketClasses = "absolute w-12 h-12 border-primary-foreground transition-all duration-300 ease-in-out";

  return (
    <div
      className={cn(
        "absolute inset-0 z-30 flex items-center justify-center transition-opacity duration-300",
        isFocusing ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
    >
      <div className="relative w-40 h-60">
        <div className={cn(bracketClasses, "border-t-8 border-l-8", isFocusing ? "top-0 left-0" : "top-4 left-4")} />
        <div className={cn(bracketClasses, "border-t-8 border-r-8", isFocusing ? "top-0 right-0" : "top-4 right-4")} />
        <div className={cn(bracketClasses, "border-b-8 border-l-8", isFocusing ? "bottom-0 left-0" : "bottom-4 left-4")} />
        <div className={cn(bracketClasses, "border-b-8 border-r-8", isFocusing ? "bottom-0 right-0" : "bottom-4 right-4")} />
        {isFocusing && (
          <div className="absolute bottom-[-3rem] left-1/2 -translate-x-1/2 text-center text-primary-foreground font-mono text-xs">
            <p>half press shutter</p>
            <p>attempting to focus/expose</p>
          </div>
        )}
      </div>
    </div>
  );
}
