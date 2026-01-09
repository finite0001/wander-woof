import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";

const pricingTiers = [
  {
    name: "Tier 1",
    price: "$75",
    description: "Standard destination countries",
    countries: [
      "Canada", "Mexico", "Costa Rica", "France", "Germany", "Spain", 
      "Ireland", "Italy", "Netherlands", "Belgium", "Austria", "Portugal",
      "Greece", "Sweden", "Norway", "Denmark", "Finland", "Switzerland"
    ],
    features: [
      "EU & Americas destinations",
      "Compliance review & gap analysis",
      "Documentation preparation",
      "USDA endorsement coordination",
      "48-72 hour turnaround",
    ],
    cta: "Submit a Case",
    highlighted: false,
  },
  {
    name: "Tier 2",
    price: "$125",
    description: "Complex destination countries",
    countries: [
      "United Kingdom", "China", "Philippines", "Thailand", "South Korea",
      "Taiwan", "Hong Kong", "Israel", "United Arab Emirates", "South Africa"
    ],
    features: [
      "Additional documentation requirements",
      "Multi-step compliance protocols",
      "Extended documentation review",
      "USDA endorsement coordination",
      "Priority support",
    ],
    cta: "Submit a Case",
    highlighted: true,
  },
  {
    name: "Tier 3",
    price: "$200+",
    description: "High-complexity destinations",
    countries: [
      "Australia", "New Zealand", "Japan", "Singapore", "Hawaii (returning pets)"
    ],
    features: [
      "RNATT titer test coordination",
      "180+ day timeline management",
      "Import permit assistance",
      "Quarantine coordination",
      "Dedicated case manager",
    ],
    cta: "Submit a Case",
    highlighted: false,
  },
];

const Pricing = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <SEO 
        title="Pricing for Veterinary Practices"
        description="Transparent per-case pricing for USDA export certificate support. Standard destinations starting at $75, complex destinations at $125. No hidden fees."
        canonical="/pricing"
        keywords="pet travel certificate cost, USDA health certificate price, international pet travel pricing, veterinary export certificate fees"
      />
      <Header />
      <main id="main-content" className="flex-1 pt-24 pb-20" role="main">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Pricing for Practices
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Transparent, per-case pricing with no hidden fees. Pay only for the cases you submit.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative rounded-2xl p-8 ${
                  tier.highlighted
                    ? "bg-primary text-primary-foreground shadow-xl scale-105"
                    : "bg-card shadow-card"
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full">
                    Most Common
                  </div>
                )}

                <h3 className={`text-xl font-bold mb-2 ${tier.highlighted ? "text-primary-foreground" : "text-foreground"}`}>
                  {tier.name}
                </h3>
                <div className="mb-4">
                  <span className={`text-4xl font-extrabold ${tier.highlighted ? "text-primary-foreground" : "text-foreground"}`}>
                    {tier.price}
                  </span>
                  {tier.price !== "Custom" && (
                    <span className={`text-sm ${tier.highlighted ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                      {" "}/ case
                    </span>
                  )}
                </div>
                <p className={`text-sm mb-6 ${tier.highlighted ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                  {tier.description}
                </p>

                <div className="mb-6">
                  <p className={`text-xs font-medium mb-2 ${tier.highlighted ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                    Destinations include:
                  </p>
                  <p className={`text-xs leading-relaxed ${tier.highlighted ? "text-primary-foreground/80" : "text-muted-foreground/80"}`}>
                    {tier.countries.join(", ")}
                  </p>
                </div>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${tier.highlighted ? "text-primary-foreground" : "text-accent"}`} />
                      <span className={tier.highlighted ? "text-primary-foreground/90" : "text-muted-foreground"}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  className={`w-full ${
                    tier.highlighted
                      ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                      : ""
                  }`}
                  variant={tier.highlighted ? "default" : "outline"}
                >
                  <Link to="/intake">
                    {tier.cta}
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-16 text-center"
          >
            <p className="text-muted-foreground mb-4">
              Questions about pricing or volume discounts?
            </p>
            <Button variant="outline" asChild>
              <a href="mailto:hello@wanderwoof.com">
                Contact Us
              </a>
            </Button>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Pricing;
