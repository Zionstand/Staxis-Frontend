import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "../../../../components/ui/badge";

const faqs = [
  {
    q: "What is included in 'Website Care'?",
    a: "It includes security monitoring, daily backups, core/plugin updates, and technical support.",
  },
  {
    q: "Do I need to be on your hosting?",
    a: "No, we can manage your site on almost any major hosting provider.",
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
