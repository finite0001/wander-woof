import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="Privacy Policy" 
        description="Privacy Policy for Wanderwoof pet travel documentation services. Learn how we protect your personal information and pet data."
        canonical="/privacy"
        noIndex={true}
      />
      <Header />
      
      <main className="flex-1 container mx-auto px-4 pt-24 pb-16 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-8">Privacy Policy</h1>
        <p className="text-muted-foreground mb-8">Last updated: January 2025</p>
        
        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">1. Information We Collect</h2>
            <p className="text-muted-foreground mb-4">
              We collect information you provide directly to us when using our pet travel documentation services, including:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Pet owner contact information (name, email, phone, address)</li>
              <li>Pet information (name, species, breed, microchip number, medical records)</li>
              <li>Travel details (destination country, travel dates)</li>
              <li>Uploaded veterinary documents and health certificates</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">2. How We Use Your Information</h2>
            <p className="text-muted-foreground mb-4">We use the information we collect to:</p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Process and prepare your pet's international travel documentation</li>
              <li>Communicate with you about your submission status</li>
              <li>Verify compliance with destination country requirements</li>
              <li>Coordinate with USDA-APHIS for endorsement services</li>
              <li>Improve our services and customer experience</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">3. Information Sharing</h2>
            <p className="text-muted-foreground mb-4">
              We may share your information with:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>USDA-APHIS for required endorsement processing</li>
              <li>Destination country authorities as required for import permits</li>
              <li>Your referring veterinarian when applicable</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              We do not sell your personal information to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">4. Data Security</h2>
            <p className="text-muted-foreground">
              We implement appropriate technical and organizational measures to protect your personal information 
              against unauthorized access, alteration, disclosure, or destruction. All data is encrypted in transit 
              and at rest.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">5. Data Retention</h2>
            <p className="text-muted-foreground">
              We retain your information for as long as necessary to fulfill the purposes outlined in this policy, 
              comply with legal obligations, and resolve disputes. Veterinary records are retained in accordance 
              with applicable veterinary practice regulations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">6. Your Rights</h2>
            <p className="text-muted-foreground mb-4">You have the right to:</p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Access your personal information</li>
              <li>Correct inaccurate information</li>
              <li>Request deletion of your information</li>
              <li>Opt out of marketing communications</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">7. Contact Us</h2>
            <p className="text-muted-foreground">
              If you have questions about this Privacy Policy, please contact us at{" "}
              <a href="mailto:privacy@wanderwoof.com" className="text-primary hover:underline">
                privacy@wanderwoof.com
              </a>
            </p>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
