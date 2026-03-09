import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";
import { StructuredData } from "@/components/StructuredData";
import { Link } from "react-router-dom";

const Services = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <SEO 
        title="Pet Travel Certification Services"
        description="Comprehensive international pet travel certification services. USDA export health certificates, compliance review, documentation preparation, and endorsement coordination for over 33 countries."
        canonical="/services"
        keywords="pet travel services, USDA export certificate, international pet documentation, veterinary travel support, pet health certificate, dog cat travel abroad"
      />
      <StructuredData page="services" />
      <Header />
      <main id="main-content" className="flex-1 pt-24 pb-20" role="main">
        <div className="container mx-auto px-4 max-w-4xl">
          
          {/* Main Heading */}
          <article>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              International Pet Travel Certification Services
            </h1>
            
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Wanderwoof Pet Travel provides comprehensive export health certificate services for pets 
              traveling internationally. We are a veterinarian-owned service that handles compliance review, 
              documentation preparation, and USDA endorsement coordination for dogs, cats, livestock, and 
              exotic animals traveling to over 30 countries worldwide.
            </p>

            {/* Table of Contents */}
            <nav className="bg-muted/50 rounded-xl p-6 mb-12" aria-label="Table of Contents">
              <h2 className="text-lg font-semibold text-foreground mb-4">On This Page</h2>
              <ul className="space-y-2 text-sm">
                <li><a href="#what-we-do" className="text-primary hover:underline">What We Do</a></li>
                <li><a href="#services-offered" className="text-primary hover:underline">Services Offered</a></li>
                <li><a href="#supported-destinations" className="text-primary hover:underline">Supported Destinations</a></li>
                <li><a href="#supported-animals" className="text-primary hover:underline">Supported Animals</a></li>
                <li><a href="#certification-process" className="text-primary hover:underline">Certification Process</a></li>
                <li><a href="#pricing" className="text-primary hover:underline">Pricing</a></li>
                <li><a href="#for-veterinary-practices" className="text-primary hover:underline">For Veterinary Practices</a></li>
                <li><a href="#faq" className="text-primary hover:underline">Frequently Asked Questions</a></li>
              </ul>
            </nav>

            {/* What We Do */}
            <section id="what-we-do" className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">What We Do</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                International pet travel requires specific documentation that varies by destination country. 
                The process typically involves health examinations, vaccinations, microchip verification, 
                and government endorsement of export health certificates. Wanderwoof simplifies this complex 
                process by providing expert guidance and handling the administrative burden.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Our founder, <Link to="/about" className="text-primary hover:underline">Dr. Susan Edler, DVM, MPH</Link>, 
                brings over a decade of veterinary experience and a Master's in Public Health to every case. 
                This combination of clinical expertise and regulatory knowledge ensures your pet's documentation 
                meets all requirements for successful international travel.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Every case submitted to Wanderwoof is reviewed by a USDA-accredited veterinarian. We do not 
                rely solely on automated systems—clinical judgment is applied to identify potential issues 
                and provide personalized recommendations for each pet's unique situation.
              </p>
            </section>

            {/* Services Offered */}
            <section id="services-offered" className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">Services Offered</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Compliance Review and Gap Analysis</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                We analyze your pet's medical records and compare them against destination country requirements. 
                Our review identifies missing vaccinations, timing issues, and documentation gaps before they 
                become problems. This proactive approach prevents last-minute complications that could delay 
                or cancel your pet's travel.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Documentation Preparation</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Export health certificates require specific formatting and information. We prepare all 
                required documentation including health certificate forms, vaccination records compilation, 
                microchip verification documents, parasite treatment certifications, and species-specific 
                attestations required by destination countries.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">USDA Endorsement Coordination</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                The USDA must endorse export health certificates for most international destinations. We 
                handle the submission process through VEHCS (Veterinary Export Health Certification System), 
                review documents before submission to minimize rejections, track endorsement status, and 
                resolve any issues that arise with USDA offices.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Rabies Titer Test Coordination</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Certain destinations require FAVN (Fluorescent Antibody Virus Neutralization) or RNATT 
                (Rabies Neutralizing Antibody Titer Test) results showing adequate rabies antibody levels. 
                These tests often require a 180-day wait period before travel. We provide guidance on lab 
                selection, sample submission timing, result tracking, and wait period calculation.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Import Permit Assistance</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Countries like Australia, New Zealand, Japan, and Singapore require advance import permits. 
                We assist with permit applications, submission to foreign authorities, permit tracking, 
                and quarantine coordination where required.
              </p>
            </section>

            {/* Supported Destinations */}
            <section id="supported-destinations" className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">Supported Destinations</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Wanderwoof supports pet travel certification to over 30 countries. Requirements and 
                complexity vary significantly by destination. See our <Link to="/pricing" className="text-primary hover:underline">pricing page</Link> for 
                complete destination lists by tier.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Standard Destinations (Tier 1)</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                European Union countries and most of the Americas have straightforward requirements 
                including microchip, rabies vaccination, and standard health certificate. Destinations 
                include Canada, Mexico, Costa Rica, France, Germany, Spain, Ireland, Italy, Netherlands, 
                Belgium, Austria, Portugal, Greece, Sweden, Norway, Denmark, Finland, and Switzerland.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Complex Destinations (Tier 2)</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                These countries require additional documentation, multiple veterinary examinations, or 
                country-specific forms. Destinations include United Kingdom, China, Philippines, Thailand, 
                South Korea, Taiwan, Hong Kong, Israel, United Arab Emirates, and South Africa.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">High-Complexity Destinations (Tier 3)</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                These destinations require rabies titer testing with extended wait periods, import permits, 
                and often quarantine upon arrival. The process typically takes 6+ months to complete. 
                Destinations include Australia, New Zealand, Japan, Singapore, and Hawaii for pets 
                returning from high-risk rabies countries.
              </p>
            </section>

            {/* Supported Animals */}
            <section id="supported-animals" className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">Supported Animals</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Dr. Edler's background as a mixed animal veterinarian enables Wanderwoof to support a 
                wide range of species beyond typical companion animals.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Companion Animals</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Dogs and cats represent the majority of our cases. We handle all breeds and ages, 
                including brachycephalic breeds that may have airline restrictions.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Livestock</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                We provide export certification for cattle, goats, pigs, sheep, and bison. Livestock 
                exports often involve additional testing requirements and coordination with state 
                veterinarian offices.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Exotic Animals</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Dr. Edler has experience with camels, wallabies, and other exotic species. Exotic animal 
                exports require species-specific knowledge of CITES regulations, health testing requirements, 
                and destination country import rules. <Link to="/contact" className="text-primary hover:underline">Contact us</Link> for exotic 
                animal inquiries.
              </p>
            </section>

            {/* Certification Process */}
            <section id="certification-process" className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">Certification Process</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Our streamlined process guides you from initial submission to endorsed certificate.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Step 1: Submit Your Case</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Begin by <Link to="/intake" className="text-primary hover:underline">submitting your case</Link> through 
                our intake form. Upload your pet's medical records, vaccination history, and travel 
                itinerary. Provide pet and owner contact information.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Step 2: AI-Powered Analysis</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Our system extracts key information from uploaded documents and performs initial compliance 
                screening against destination requirements. This automated analysis identifies obvious 
                gaps and prepares the case for veterinary review.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Step 3: DVM Review</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                A USDA-accredited veterinarian reviews every case. Clinical judgment is applied to 
                evaluate edge cases, interpret unclear records, and provide personalized recommendations. 
                You receive a detailed gap analysis with specific action items.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Step 4: Travel Exam Coordination</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Most destinations require a veterinary examination within a specific timeframe before 
                travel (typically 10 days). We provide your local veterinarian with clear instructions 
                and prepared documentation to complete the health certificate.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Step 5: USDA Endorsement</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                After your veterinarian completes and signs the health certificate, we submit it to 
                USDA via VEHCS for federal endorsement. This endorsement is required for entry into 
                most countries. Turnaround is typically 2-5 business days.
              </p>
            </section>

            {/* Pricing */}
            <section id="pricing" className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">Pricing</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Pricing is based on destination complexity. All tiers include compliance review, 
                documentation preparation, and USDA endorsement coordination.
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
                <li><strong>Tier 1 (Standard Destinations):</strong> $75 - EU and Americas</li>
                <li><strong>Tier 2 (Complex Destinations):</strong> $125 - UK, Asia, Middle East</li>
                <li><strong>Tier 3 (High-Complexity):</strong> $200+ - Australia, Japan, New Zealand</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                See complete destination lists and features on our <Link to="/pricing" className="text-primary hover:underline">pricing page</Link>. 
                Volume pricing available for veterinary practices handling multiple cases per month.
              </p>
            </section>

            {/* For Veterinary Practices */}
            <section id="for-veterinary-practices" className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">For Veterinary Practices</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Wanderwoof partners with veterinary practices to handle the administrative complexity 
                of international pet travel. This allows practices to offer international travel 
                support without dedicating significant staff time to research and paperwork.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">Partnership Benefits</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
                <li><strong>Save Staff Time:</strong> Redirect 2+ hours per case from paperwork to patient care</li>
                <li><strong>Reduce Risk:</strong> Expert compliance review catches gaps before USDA submission</li>
                <li><strong>Direct Communication:</strong> DVM-to-DVM support for complex cases and questions</li>
                <li><strong>Stay Current:</strong> We track regulation changes across 33+ countries</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">How Practice Partnerships Work</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                The referring practice collects initial medical records and refers the client to 
                Wanderwoof. We handle compliance review, documentation preparation, and client 
                communication. The practice performs the travel exam using our prepared documentation. 
                We coordinate USDA endorsement and deliver the final certificate.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                <Link to="/contact" className="text-primary hover:underline">Contact us</Link> to discuss 
                volume pricing and dedicated account support for practices handling multiple international 
                travel cases.
              </p>
            </section>

            {/* FAQ */}
            <section id="faq" className="mb-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">Frequently Asked Questions</h2>

              <h3 className="text-lg font-semibold text-foreground mb-2 mt-6">How long is the health certificate valid?</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                The health certificate is valid for 30 days from the date of the travel exam. For EU 
                destinations, the pet must enter within 10 days of USDA endorsement.
              </p>

              <h3 className="text-lg font-semibold text-foreground mb-2 mt-6">Do I need a rabies titer test?</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                It depends on your destination. EU countries accept rabies vaccination without a titer 
                test for dogs and cats from the US. Countries like Japan, Australia, Singapore, and 
                New Zealand require FAVN or RNATT titer tests with a 180-day wait period.
              </p>

              <h3 className="text-lg font-semibold text-foreground mb-2 mt-6">How far in advance should I start?</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                For Tier 1 destinations, 2-4 weeks before travel is typically sufficient. For Tier 2, 
                allow 4-6 weeks. For Tier 3 destinations requiring titer tests, start at least 7 months 
                before travel to allow for the 180-day wait period.
              </p>

              <h3 className="text-lg font-semibold text-foreground mb-2 mt-6">Can you help with return travel to the US?</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Our primary focus is outbound travel from the US. Return requirements vary by your 
                pet's vaccination status and the country you're returning from. We can provide guidance 
                on US entry requirements as part of our service.
              </p>

              <h3 className="text-lg font-semibold text-foreground mb-2 mt-6">What if my pet has health issues?</h3>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Pets with health conditions can often travel with appropriate documentation. Our DVM 
                review identifies any concerns and provides guidance on how to address them. Some 
                conditions may require additional veterinary letters or treatment documentation.
              </p>
            </section>

            {/* Call to Action */}
            <section className="bg-primary/5 rounded-2xl p-8 text-center">
              <h2 className="text-2xl font-bold text-foreground mb-4">Ready to Get Started?</h2>
              <p className="text-muted-foreground mb-6">
                Submit your case today and receive a compliance review within 48 hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/intake" 
                  className="inline-flex items-center justify-center bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                  Submit a Case
                </Link>
                <Link 
                  to="/contact" 
                  className="inline-flex items-center justify-center border border-input bg-background px-6 py-3 rounded-lg font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  Contact Us
                </Link>
              </div>
            </section>
          </article>

        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Services;