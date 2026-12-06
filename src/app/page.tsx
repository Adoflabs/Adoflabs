import { Navbar } from "@/components/Navbar";
import { RobotHero } from "@/components/robot/RobotHero";
import { ThesisSection } from "@/components/thesis/ThesisSection";
import { DataProblemSection } from "@/components/dataproblem/DataProblemSection";
import { SolutionsSection } from "@/components/solutions/SolutionsSection";
import { RepresentationsSection } from "@/components/representations/RepresentationsSection";
import { PhysicalAiSection } from "@/components/physicalai/PhysicalAiSection";
import { PipelineSection } from "@/components/pipeline/PipelineSection";
import { TrustSection } from "@/components/trust/TrustSection";
import { FaqSection } from "@/components/faq/FaqSection";
import { FooterSection } from "@/components/footer/FooterSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <RobotHero />
        <ThesisSection />
        <DataProblemSection />
        <SolutionsSection />
        <RepresentationsSection />
        <PhysicalAiSection />
        <PipelineSection />
        <TrustSection />
        <FaqSection />
      </main>
      <FooterSection />
    </>
  );
}
