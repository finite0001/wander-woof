import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Stethoscope, MessageCircle, ShieldCheck, GraduationCap } from "lucide-react";

const differentiators = [
  {
    icon: Stethoscope,
    title: "DVM-Owned & Operated",
    description:
      "A USDA accredited DVM personally reviews every case.",
  },
  {
    icon: MessageCircle,
    title: "DVM-to-DVM Communication",
    description:
      "Have a complex case? Speak directly with a veterinarian who understands the clinical nuances—not a call center.",
  },
  {
    icon: ShieldCheck,
    title: "Clinical Judgment You Can Trust",
    description:
      "Our DVM background means we catch potential compliance issues that non-veterinarians simply don't see—and we understand the risk and importance of a successfully prepared health certificate.",
  },
  {
    icon: GraduationCap,
    title: "USDA-Accredited Expertise",
    description:
      "Combined veterinary training and USDA accreditation gives us insight into both animal health and regulatory requirements.",
  },
];

const DVMDifferentiatorSection = forwardRef<HTMLElement>((_, ref) => {
  return (
    <section ref={ref} className="py-20 md:py-28 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Stethoscope className="w-4 h-4" />
            The Veterinarian Difference
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Why Partner With a DVM-Led Practice?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Most export certificate companies aren't run by veterinarians. That
            means you're trusting non-DVMs to navigate complex animal health
            documentation. We do it differently.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {differentiators.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex gap-4 p-6 bg-card rounded-2xl shadow-card"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
});

DVMDifferentiatorSection.displayName = "DVMDifferentiatorSection";
export default DVMDifferentiatorSection;
