import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What documents do I need to provide for each case?",
    answer:
      "We need the pet's current vaccination records, rabies certificate with microchip verification, any titer test results if applicable, and basic owner/pet information. Our intake form guides you through exactly what's needed for each destination country.",
  },
  {
    question: "What is your typical turnaround time?",
    answer:
      "Standard cases are completed within 48-72 hours. Complex destinations (EU, UK, Japan, Australia) may require 5-7 business days due to additional documentation requirements. Rush processing is available for urgent cases.",
  },
  {
    question: "Which countries do you support?",
    answer:
      "We support 30+ destination countries including popular destinations like Canada, Mexico, UK, EU member states, Japan, Australia, and more. Each country has specific requirements that we track and verify for compliance.",
  },
  {
    question: "How long is my certificate valid?",
    answer:
      "The certificate is valid for 30 days from date of exam and the pet must enter the EU within 10 days of USDA endorsement.",
  },
  {
    question: "How does the USDA endorsement process work?",
    answer:
      "After you complete the health certificate, we coordinate directly with your local USDA-APHIS Veterinary Services office for endorsement. We handle scheduling, document submission, and follow-up so you don't have to.",
  },
  {
    question: "What happens if there's a compliance gap?",
    answer:
      "Our review process identifies gaps before USDA submission. We'll notify you immediately with specific guidance on what's needed—whether it's an additional vaccine, updated titer, or timing adjustment—so you can address it with your client.",
  },
  {
    question: "Do you handle liability for the certificate?",
    answer:
      "The referring veterinarian remains the certifying DVM on the health certificate. We provide compliance review and documentation support, but the clinical examination and certification responsibility stays with your practice.",
  },
];

const FAQSection = forwardRef<HTMLElement>((_, ref) => {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section ref={ref} className="py-20 bg-secondary/30">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Common questions from referring veterinary practices about our export certificate support.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card rounded-xl px-6 shadow-card border-none"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:no-underline py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
});

FAQSection.displayName = "FAQSection";

export default FAQSection;
