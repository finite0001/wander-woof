import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Globe, CheckCircle2 } from "lucide-react";

const countries = [
  { name: "Australia", flag: "🇦🇺", complexity: "complex" },
  { name: "Austria", flag: "🇦🇹", complexity: "standard" },
  { name: "Belgium", flag: "🇧🇪", complexity: "standard" },
  { name: "Canada", flag: "🇨🇦", complexity: "standard" },
  { name: "China", flag: "🇨🇳", complexity: "complex" },
  { name: "Costa Rica", flag: "🇨🇷", complexity: "standard" },
  { name: "Denmark", flag: "🇩🇰", complexity: "standard" },
  { name: "Finland", flag: "🇫🇮", complexity: "moderate" },
  { name: "France", flag: "🇫🇷", complexity: "standard" },
  { name: "Germany", flag: "🇩🇪", complexity: "standard" },
  { name: "Greece", flag: "🇬🇷", complexity: "standard" },
  { name: "Hong Kong", flag: "🇭🇰", complexity: "complex" },
  { name: "Ireland", flag: "🇮🇪", complexity: "standard" },
  { name: "Israel", flag: "🇮🇱", complexity: "complex" },
  { name: "Italy", flag: "🇮🇹", complexity: "standard" },
  { name: "Japan", flag: "🇯🇵", complexity: "complex" },
  { name: "Mexico", flag: "🇲🇽", complexity: "standard" },
  { name: "Netherlands", flag: "🇳🇱", complexity: "standard" },
  { name: "New Zealand", flag: "🇳🇿", complexity: "complex" },
  { name: "Norway", flag: "🇳🇴", complexity: "moderate" },
  { name: "Philippines", flag: "🇵🇭", complexity: "complex" },
  { name: "Portugal", flag: "🇵🇹", complexity: "standard" },
  { name: "Singapore", flag: "🇸🇬", complexity: "complex" },
  { name: "South Africa", flag: "🇿🇦", complexity: "complex" },
  { name: "South Korea", flag: "🇰🇷", complexity: "complex" },
  { name: "Spain", flag: "🇪🇸", complexity: "standard" },
  { name: "Sweden", flag: "🇸🇪", complexity: "standard" },
  { name: "Switzerland", flag: "🇨🇭", complexity: "standard" },
  { name: "Taiwan", flag: "🇹🇼", complexity: "complex" },
  { name: "Thailand", flag: "🇹🇭", complexity: "complex" },
  { name: "United Arab Emirates", flag: "🇦🇪", complexity: "complex" },
  { name: "United Kingdom", flag: "🇬🇧", complexity: "complex" },
];

const CountriesSection = forwardRef<HTMLElement>((_, ref) => {
  return (
    <section ref={ref} className="py-20 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
            <Globe className="w-4 h-4" />
            Global Coverage
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Destinations We Support
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Expert compliance support for {countries.length} destination countries, from standard to high-requirement destinations.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 max-w-6xl mx-auto mb-8"
        >
          {countries.map((country, index) => (
            <motion.div
              key={country.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.03 }}
              className={`relative bg-card rounded-xl p-4 text-center shadow-card hover:shadow-card-hover transition-shadow ${
                country.complexity === "complex" ? "ring-1 ring-primary/20" : ""
              }`}
            >
              <span className="text-3xl mb-2 block">{country.flag}</span>
              <span className="text-sm font-medium text-foreground block">
                {country.name}
              </span>
              {country.complexity === "complex" && (
                <span className="text-[10px] text-primary font-medium uppercase tracking-wider">
                  Complex
                </span>
              )}
              {country.complexity === "moderate" && (
                <span className="text-[10px] text-accent font-medium uppercase tracking-wider">
                  Moderate
                </span>
              )}
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-accent" />
            EU Pet Passport Support
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-accent" />
            Titer Test Coordination
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-accent" />
            Multi-Stop Itineraries
          </div>
        </motion.div>
      </div>
    </section>
  );
});

CountriesSection.displayName = "CountriesSection";
export default CountriesSection;
