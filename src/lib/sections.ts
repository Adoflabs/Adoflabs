/** The nine sections of the landing page, in the order a visitor's questions arrive. */
export interface Section {
  id: string;
  n: string;
  label: string;   // short label shown in the navbar
  title: string;   // menu title
  question: string; // the visitor question this section answers
}

export const SECTIONS: Section[] = [
  { id: "overview", n: "01", label: "Overview", title: "Overview", question: "Why should I care?" },
  { id: "who-we-are", n: "02", label: "Who we are", title: "Who we are", question: "Who are you?" },
  { id: "solutions", n: "03", label: "Solutions", title: "Our solutions", question: "What can you do for me?" },
  { id: "deliverables", n: "04", label: "Deliverables", title: "Data capabilities & deliverables", question: "What exactly can I get?" },
  { id: "why-adoflabs", n: "05", label: "Why Adoflabs", title: "Our differentiation", question: "Why should I choose you?" },
  { id: "engine", n: "06", label: "Data engine", title: "Physical Data Engine", question: "How does it work?" },
  { id: "physical-ai", n: "07", label: "Physical AI", title: "Built for Physical AI", question: "Is this relevant to my model?" },
  { id: "quality", n: "08", label: "Quality & trust", title: "Quality, evidence & trust", question: "Can I trust your work?" },
  { id: "work-with-us", n: "09", label: "Work with us", title: "Working with Adoflabs", question: "How do we begin?" },
];
