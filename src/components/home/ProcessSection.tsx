import { motion } from "framer-motion";
import { FileText, Search, FileCheck } from "lucide-react";

const steps = [
  {
    icon: FileText,
    step: "01",
    title: "Submit Records",
    description: "Upload your pet's medical records, microchip info, and travel details. Our AI assistant helps organize everything.",
  },
  {
    icon: Search,
    step: "02",
    title: "Expert Review",
    description: "Dr. Edler personally reviews all records, validates compliance, and identifies any missing requirements.",
  },
  {
    icon: FileCheck,
    step: "03",
    title: "Receive Certificates",
    description: "Get your signed export health certificates, timeline checklist, and step-by-step travel guidance.",
  },
];

const ProcessSection = () => {
  return (
    <section id="process-section" className="py-20 md:py-28 bg-card">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Simple 3-Step Process
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From submission to certification, we handle the complexity of international pet travel requirements.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative"
            >
              <div className="bg-background rounded-2xl p-8 shadow-card hover:shadow-card-hover transition-shadow h-full">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <step.icon className="w-7 h-7 text-primary" />
                </div>
                <span className="text-xs font-bold text-accent uppercase tracking-wider">
                  Step {step.step}
                </span>
                <h3 className="text-xl font-bold text-foreground mt-2 mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-border" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
