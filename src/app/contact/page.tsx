import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ContactBuilder } from "@/components/contact/ContactBuilder";

export const metadata: Metadata = {
  title: "Contact | Adoflabs",
  description: "Tell us what your robot needs to learn. Build a short dataset brief and talk to the Adoflabs founders.",
};

export default function ContactPage() {
  return (
    <div className="min-h-svh bg-ink text-fg">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-5 pt-6 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Adoflabs home">
          <Logo className="h-[34px] w-auto" />
        </Link>
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-[13px] text-dim transition-colors hover:border-white/25 hover:text-fg"
        >
          <span className="transition-transform group-hover:-translate-x-0.5" aria-hidden>←</span>
          Back to site
        </Link>
      </header>

      <main>
        <ContactBuilder />
      </main>

      <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/[.08] px-5 py-5 font-mono text-[11px] tracking-[0.06em] text-faint sm:px-8 lg:px-12">
        <span>© 2026 Adoflabs. All rights reserved.</span>
        <span>Physical AI Data Infrastructure</span>
      </footer>
    </div>
  );
}
