import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import ProcessSection from "@/components/home/ProcessSection";
import DVMDifferentiatorSection from "@/components/home/DVMDifferentiatorSection";
import ComparisonTable from "@/components/home/ComparisonTable";
import TrustSection from "@/components/home/TrustSection";
import CountriesSection from "@/components/home/CountriesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FAQSection from "@/components/home/FAQSection";
import CTASection from "@/components/home/CTASection";
import { SEO } from "@/components/SEO";
import { StructuredData } from "@/components/StructuredData";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <SEO canonical="/" />
      <StructuredData page="home" />
      <Header />
      <main id="main-content" className="flex-1" role="main">
        <HeroSection />
        <DVMDifferentiatorSection />
        <ComparisonTable />
        <ProcessSection />
        <CountriesSection />
        <TrustSection />
        <TestimonialsSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
