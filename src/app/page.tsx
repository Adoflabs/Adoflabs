import { Navbar } from "@/components/Navbar";
import { RobotHero } from "@/components/robot/RobotHero";
import { ThesisSection } from "@/components/thesis/ThesisSection";
import { DataProblemSection } from "@/components/dataproblem/DataProblemSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <RobotHero />
        <ThesisSection />
        <DataProblemSection />
      </main>
    </>
  );
}
