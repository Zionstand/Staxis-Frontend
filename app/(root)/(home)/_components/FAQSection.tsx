import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "../../../../components/ui/badge";

const faqs = [
  {
    q: "What exactly does STAXIS manage?",
    a: "STAXIS covers your full technology stack — Microsoft 365 environments, cloud infrastructure, business email, endpoint security, data reporting, and digital operations. Think of us as your outsourced IT and data function.",
  },
  {
    q: "Do we need to have an internal IT person already?",
    a: "No. STAXIS is designed to be your IT function, not supplement one. Most of our clients come to us precisely because they don't have a dedicated IT team and need enterprise-grade management without the overhead of hiring.",
  },
  {
    q: "What does onboarding look like?",
    a: "We start with a scoped assessment of your current environment, then hand you a clear action plan. Onboarding is structured and guided — your team doesn't need to figure anything out.",
  },
  {
    q: "Can I choose only one service area?",
    a: "Yes. Our plans are structured by track — Web Infrastructure, IT Operations, and Data Intelligence. You can start with one and add more as your needs grow.",
  },
  {
    q: "Can I cancel my plan anytime?",
    a: "Yes, our plans are month-to-month with no long-term contracts.",
  },
];

export const FAQSection = () => (
  <section id="faq" className="py-24 bg-white">
    <div className="container max-w-3xl">
      <div className="text-center mb-8">
        <Badge
          variant="outline"
          className="text-primary border-primary/20 bg-primary/5 mb-4"
        >
          FREQUENTLY ASKED QUESTIONS
        </Badge>
        <h2 className="text-4xl font-bold text-slate-900">
          Got Questions? We Have <span className="text-primary">Answers</span>
        </h2>
      </div>

      <Accordion type="single" collapsible className="w-full">
        {faqs.map((faq, i) => (
          <AccordionItem
            key={i}
            value={`item-${i}`}
            className="border-b border-slate-100 py-2"
          >
            <AccordionTrigger className="text-left font-bold text-slate-800 hover:text-primary">
              {faq.q}
            </AccordionTrigger>
            <AccordionContent className="text-slate-500 leading-relaxed">
              {faq.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);
