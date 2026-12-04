import { Navbar } from "@/components/Navbar";
import { RobotHero } from "@/components/robot/RobotHero";
import { ThesisSection } from "@/components/thesis/ThesisSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <RobotHero />
        <ThesisSection />
      </main>
    </>
  );
}
