"use client";
import { keepForLanguageSwitch } from "@/lib/keep";

/** Link to the same page in the other language, taking what was typed along. */
export default function LangLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      onClick={async (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        await keepForLanguageSwitch();
        window.location.assign(href);
      }}
    >
      {children}
    </a>
  );
}
