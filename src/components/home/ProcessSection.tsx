import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Upload, ClipboardCheck, Stamp } from "lucide-react";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Submit Case",
    description: "Upload patient records, vaccination history, and travel details. We handle the documentation formatting and organization.",
  },
  {
    icon: ClipboardCheck,
    step: "02",
    title: "Compliance Review",
    description: "We verify destination-specific requirements, flag gaps in vaccination timing, and ensure all documentation meets USDA standards.",
  },
  {
    icon: Stamp,
    step: "03",
    title: "USDA Endorsement",
    description: "We prepare final drafts and upload to VEHCS so DVMs can focus on patient care, ensuring animals are healthy and fit to travel, then can sign and submit for endorsement.",
  },
];

const ProcessSection = forwardRef<HTMLElement>((_, ref) => {
  return (
    <section ref={ref} id="process-section" className="py-20 md:py-28 bg-card">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We handle the complexity of international export requirements so you can focus on patient care.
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
});

ProcessSection.displayName = "ProcessSection";
export default ProcessSection;
