import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Stethoscope, Globe, Award } from "lucide-react";

const stats = [
  { icon: Stethoscope, value: "DVM", label: "Veterinarian-Owned" },
  { icon: Award, value: "500+", label: "Certificates Endorsed" },
  { icon: Globe, value: "30+", label: "Countries Supported" },
];

const TrustSection = forwardRef<HTMLElement>((_, ref) => {
  return (
    <section ref={ref} className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Trusted by Veterinary Practices
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We partner with accredited veterinarians to streamline international export certification and reduce administrative burden.
          </p>
        </motion.div>

        <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="text-center p-6"
            >
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                <stat.icon className="w-6 h-6 text-accent" />
              </div>
              <div className="text-2xl md:text-3xl font-bold text-foreground mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
});

TrustSection.displayName = "TrustSection";
export default TrustSection;
