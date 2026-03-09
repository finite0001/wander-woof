import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";

const TermsOfService = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="Terms of Service" 
        description="Terms of Service for Wanderwoof pet travel documentation services. Understand your rights and responsibilities."
        canonical="/terms"
        noIndex={true}
      />
      <Header />
      
      <main className="flex-1 container mx-auto px-4 pt-24 pb-16 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-8">Terms of Service</h1>
        <p className="text-muted-foreground mb-8">Last updated: January 2025</p>
        
        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">1. Services Overview</h2>
            <p className="text-muted-foreground">
              Wanderwoof, operated by Dr. Susan Edler, DVM, provides pet international travel documentation 
              services including health certificate preparation, compliance review, and USDA-APHIS endorsement 
              coordination. Our services are designed to help pet owners navigate international travel requirements.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">2. Veterinary Services Disclaimer</h2>
            <p className="text-muted-foreground">
              Our documentation review services do not replace a physical veterinary examination. Pet owners 
              must ensure their pets have been examined by a USDA-accredited veterinarian within the timeframes 
              required by their destination country. We review and compile documentation but do not provide 
              direct veterinary care through this platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">3. User Responsibilities</h2>
            <p className="text-muted-foreground mb-4">By using our services, you agree to:</p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Provide accurate and complete information about your pet</li>
              <li>Upload authentic veterinary documents and records</li>
              <li>Respond promptly to requests for additional information</li>
              <li>Verify destination country requirements independently</li>
              <li>Ensure your pet meets all health requirements for travel</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">4. Accuracy of Information</h2>
            <p className="text-muted-foreground">
              While we strive to provide accurate information about international pet travel requirements, 
              regulations change frequently. We recommend verifying current requirements with official sources 
              including the destination country's embassy or consulate and the USDA-APHIS website.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">5. Limitation of Liability</h2>
            <p className="text-muted-foreground">
              Wanderwoof is not liable for travel delays, denied entry, or other issues arising from 
              incomplete or inaccurate information provided by users, changes in destination country 
              requirements, or factors outside our control. Our liability is limited to the fees paid 
              for our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">6. Payment and Refunds</h2>
            <p className="text-muted-foreground">
              Payment is required upon submission of documentation. Refunds may be issued at our discretion 
              if services cannot be completed due to factors within our control. No refunds will be issued 
              for completed services or for delays caused by incomplete user submissions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">7. Intellectual Property</h2>
            <p className="text-muted-foreground">
              All content, branding, and materials on this website are the property of Wanderwoof and 
              Dr. Susan Edler, DVM. Users may not reproduce, distribute, or create derivative works 
              without express written permission.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">8. Modifications to Terms</h2>
            <p className="text-muted-foreground">
              We reserve the right to modify these terms at any time. Continued use of our services 
              after changes constitutes acceptance of the updated terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">9. Governing Law</h2>
            <p className="text-muted-foreground">
              These terms are governed by the laws of the state in which Wanderwoof operates. Any disputes 
              shall be resolved through binding arbitration.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">10. Contact</h2>
            <p className="text-muted-foreground">
              For questions about these Terms of Service, please contact us at{" "}
              <a href="mailto:legal@wanderwoof.com" className="text-primary hover:underline">
                legal@wanderwoof.com
              </a>
            </p>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default TermsOfService;
