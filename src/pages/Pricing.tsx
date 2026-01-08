import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";

const pricingTiers = [
  {
    name: "Per Case",
    price: "$75",
    description: "Standard export certificate support",
    features: [
      "Single destination country",
      "Compliance review & gap analysis",
      "Documentation preparation",
      "USDA endorsement coordination",
      "48-72 hour turnaround",
    ],
    cta: "Submit a Case",
    highlighted: false,
  },
  {
    name: "Complex Destinations",
    price: "$125",
    description: "EU, UK, Japan, Australia & high-requirement countries",
    features: [
      "Multi-step compliance protocols",
      "Titer test verification",
      "Extended documentation review",
      "USDA endorsement coordination",
      "Priority support",
    ],
    cta: "Submit a Case",
    highlighted: true,
  },
  {
    name: "Volume Partnership",
    price: "Custom",
    description: "For practices with 10+ cases per month",
    features: [
      "Dedicated account support",
      "Discounted per-case rates",
      "Priority turnaround",
      "Quarterly compliance updates",
      "Staff training sessions",
    ],
    cta: "Contact Us",
    highlighted: false,
  },
];

const Pricing = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <SEO 
        title="Pricing for Veterinary Practices | Wanderwoof"
        description="Transparent per-case pricing for USDA export certificate support. Standard destinations starting at $75, complex destinations at $125."
        canonical="/pricing"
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
                  <Link to={tier.name === "Volume Partnership" ? "/intake" : "/intake"}>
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
