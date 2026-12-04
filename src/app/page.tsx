import { Navbar } from "@/components/Navbar";
import { RobotHero } from "@/components/robot/RobotHero";
import { SECTIONS } from "@/lib/sections";

export default function Home() {
  const next = SECTIONS[1];
  return (
    <>
      <Navbar />
      <main>
        <RobotHero />
        {/* Placeholder until section 02 is built — lets the navbar's detached state be seen. */}
        <section id={next.id} className="flex min-h-[70vh] items-center justify-center px-6">
          <div className="text-center">
            <p className="font-mono text-[11px] tracking-[0.12em] text-faint uppercase">
              {next.n} · {next.title}
            </p>
            <p className="mt-3 text-[28px] tracking-[-0.02em] text-dim">{next.question}</p>
            <p className="mt-2 text-[13px] text-faint">Next section, coming in the following step.</p>
          </div>
        </section>
      </main>
    </>
  );
}
