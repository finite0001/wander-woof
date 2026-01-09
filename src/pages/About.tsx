import { motion } from "framer-motion";
import { GraduationCap, Award, MapPin, Mail, Clock, CheckCircle2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { Link } from "react-router-dom";
import drSusanPhoto from "@/assets/dr-susan-edler.jpeg";

const credentials = [
  { label: "DVM", value: "The Ohio State University" },
  { label: "MPH", value: "Master's in Public Health" },
  { label: "Licensed", value: "NY, CO, NV, CA" },
  { label: "Experience", value: "10+ Years Clinical Practice" },
];

const specializations = [
  "Dogs, Cats & Companion Animals",
  "Livestock (Cows, Goats, Pigs, Bison)",
  "Exotic Animals (Camels, Wallabies)",
  "USDA Export Health Certificates",
  "Rabies Titer (FAVN/RNATT) Coordination",
  "High-Requirement Destinations (Japan, Australia, UK)",
];

const About = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="About Dr. Susan Edler, DVM"
        description="Dr. Susan Edler is a USDA-accredited veterinarian specializing in international pet travel certification with 12+ years of clinical experience across dogs, cats, livestock, and exotic animals."
        canonical="/about"
        keywords="Dr Susan Edler, DVM, veterinarian pet travel, USDA accredited vet, international pet health certificates, mixed animal veterinarian"
      />
      <Header />
      <main id="main-content" className="flex-1 pt-24 pb-20" role="main">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="grid md:grid-cols-3 gap-8 mb-16"
            >
              <div className="md:col-span-1">
                <div className="aspect-square rounded-2xl overflow-hidden shadow-card">
                  <img 
                    src={drSusanPhoto} 
                    alt="Dr. Susan Edler with a goat patient" 
                    className="w-full h-full object-cover"
                    loading="eager"
                    decoding="async"
                    width={400}
                    height={400}
                  />
                </div>
              </div>

              {/* Bio Content */}
              <div className="md:col-span-2">
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                  Dr. Susan Edler, DVM
                </h1>
                <p className="text-lg text-primary font-medium mb-4">
                  Mixed Animal Veterinarian • MPH
                </p>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    Colorado, USA
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-4 h-4" />
                    Category II Accredited
                  </span>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  Dr. Susan Edler is a mixed animal veterinarian with over a decade of 
                  experience providing thoughtful, detail-oriented care to a wide range 
                  of species—from dogs and cats to livestock and exotic animals, including 
                  cows, goats, pigs, bison, camels, and even wallabies.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  With a Master's degree in Public Health completed prior to veterinary 
                  school, Dr. Edler brings a strong foundation in epidemiology, disease 
                  prevention, and regulatory compliance to every case. This experience, 
                  combined with years of clinical practice, allows her and her team to 
                  anticipate challenges and guide clients through even the most complex 
                  animal travel requirements.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Dr. Edler founded Wanderwoof Pet Travel to offer a seamless, personalized 
                  approach to pet and livestock travel. Her goal is to remove uncertainty 
                  and stress from the process by providing clear guidance, meticulous 
                  preparation, and personalized support—ensuring every animal's journey 
                  is safe, comfortable, and fully compliant from start to finish.
                </p>
              </div>
            </motion.div>

            {/* Credentials Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
            >
              {credentials.map((cred) => (
                <div
                  key={cred.label}
                  className="bg-card rounded-xl p-4 shadow-card text-center"
                >
                  <div className="text-xs font-semibold text-accent uppercase tracking-wider mb-1">
                    {cred.label}
                  </div>
                  <div className="text-sm text-foreground font-medium">
                    {cred.value}
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Specializations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-card rounded-2xl p-8 shadow-card mb-16"
            >
              <h2 className="text-2xl font-bold text-foreground mb-6">
                Areas of Specialization
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {specializations.map((spec) => (
                  <div key={spec} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{spec}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Why Partner Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mb-16"
            >
              <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
                Why Practices Partner With Us
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">Save Staff Time</h3>
                  <p className="text-sm text-muted-foreground">
                    Redirect 2+ hours per case from paperwork to patient care
                  </p>
                </div>
                <div className="text-center p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Award className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">Reduce Risk</h3>
                  <p className="text-sm text-muted-foreground">
                    Expert compliance review catches gaps before USDA submission
                  </p>
                </div>
                <div className="text-center p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">Direct Communication</h3>
                  <p className="text-sm text-muted-foreground">
                    DVM-to-DVM support for complex cases and questions
                  </p>
                </div>
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-center bg-primary/5 rounded-2xl p-8"
            >
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Ready to Partner?
              </h2>
              <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
                Submit your first case or reach out with questions about our process.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild>
                  <Link to="/intake">Submit a Case</Link>
                </Button>
                <Button variant="outline" asChild>
                  <a href="mailto:hello@wanderwoof.com">Contact Dr. Edler</a>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default About;
