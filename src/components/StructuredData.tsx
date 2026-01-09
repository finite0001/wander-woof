import { Helmet } from "react-helmet-async";

const SITE_URL = typeof window !== "undefined" ? window.location.origin : "https://wanderwoof.com";

// Organization schema for the business
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "VeterinaryOrganization",
  "@id": `${SITE_URL}/#organization`,
  name: "Wanderwoof Pet Travel",
  alternateName: "Wanderwoof",
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.ico`,
  description: "Veterinarian-owned international pet travel certification service. Expert compliance review, documentation preparation, and USDA endorsement coordination.",
  foundingDate: "2024",
  founder: {
    "@type": "Person",
    name: "Dr. Susan Edler",
    jobTitle: "Founder & Veterinarian",
    description: "Mixed animal veterinarian with over a decade of experience. DVM from The Ohio State University, Master's in Public Health.",
    knowsAbout: ["Veterinary Medicine", "Pet Travel", "USDA Export Certification", "Epidemiology", "Regulatory Compliance"],
  },
  areaServed: {
    "@type": "Country",
    name: "United States"
  },
  serviceArea: [
    { "@type": "Country", name: "Canada" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "France" },
    { "@type": "Country", name: "Germany" },
    { "@type": "Country", name: "Japan" },
    { "@type": "Country", name: "Australia" },
    { "@type": "Country", name: "New Zealand" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Pet Travel Certification Services",
    itemListElement: [
      {
        "@type": "Offer",
        name: "Tier 1 - Standard Destinations",
        price: "75.00",
        priceCurrency: "USD",
        description: "EU and Americas destinations including Canada, Mexico, and most European countries"
      },
      {
        "@type": "Offer",
        name: "Tier 2 - Complex Destinations",
        price: "125.00",
        priceCurrency: "USD",
        description: "Countries with additional documentation requirements including UK, China, and UAE"
      },
      {
        "@type": "Offer",
        name: "Tier 3 - High-Complexity Destinations",
        price: "200.00",
        priceCurrency: "USD",
        description: "Countries requiring rabies titer tests and extended timelines including Australia, Japan, and New Zealand"
      }
    ]
  },
  sameAs: [],
  email: "hello@wanderwoof.com",
  knowsAbout: [
    "International Pet Travel",
    "USDA Export Health Certificates",
    "Pet Passport Requirements",
    "Rabies Titer Testing",
    "FAVN Test",
    "RNATT Test",
    "Veterinary Export Certification",
    "VEHCS",
    "Pet Import Permits"
  ]
};

// Service schema
const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${SITE_URL}/#service`,
  name: "International Pet Travel Certification",
  provider: {
    "@id": `${SITE_URL}/#organization`
  },
  serviceType: "Veterinary Export Certification",
  description: "Comprehensive export health certificate preparation, compliance review, and USDA endorsement coordination for pets traveling internationally.",
  offers: {
    "@type": "AggregateOffer",
    lowPrice: "75",
    highPrice: "200",
    priceCurrency: "USD",
    offerCount: 3
  },
  termsOfService: `${SITE_URL}/terms`,
  serviceOutput: {
    "@type": "Thing",
    name: "USDA-Endorsed Export Health Certificate"
  },
  areaServed: {
    "@type": "Country",
    name: "United States"
  }
};

// FAQ schema
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/#faq`,
  mainEntity: [
    {
      "@type": "Question",
      name: "How long is the health certificate valid?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The health certificate is valid for 30 days from the date of the travel exam. For EU destinations, the pet must enter within 10 days of USDA endorsement."
      }
    },
    {
      "@type": "Question",
      name: "Do I need a rabies titer test for my pet?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "It depends on your destination. EU countries accept rabies vaccination without a titer test for dogs and cats from the US. Countries like Japan, Australia, Singapore, and New Zealand require FAVN or RNATT titer tests with a 180-day wait period."
      }
    },
    {
      "@type": "Question",
      name: "What countries does Wanderwoof support?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Wanderwoof supports 30+ countries including Canada, Mexico, EU countries (France, Germany, Spain, Italy, etc.), United Kingdom, Japan, Australia, New Zealand, and many more. Contact us for specific destination requirements."
      }
    },
    {
      "@type": "Question",
      name: "What is the process for getting a pet travel certificate?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The process involves: 1) Submitting your case with pet records and travel details, 2) Compliance review and gap analysis, 3) Documentation preparation, 4) Travel exam with your local vet, 5) USDA endorsement via VEHCS. We guide you through each step."
      }
    },
    {
      "@type": "Question",
      name: "Can Wanderwoof help with livestock travel?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! Dr. Edler has extensive experience with livestock including cows, goats, pigs, and bison. We handle export documentation for various livestock species. Contact us for livestock-specific requirements and pricing."
      }
    }
  ]
};

// Person schema for Dr. Edler
const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/about#person`,
  name: "Dr. Susan Edler",
  honorificPrefix: "Dr.",
  honorificSuffix: "DVM, MPH",
  jobTitle: "Veterinarian",
  worksFor: {
    "@id": `${SITE_URL}/#organization`
  },
  description: "Mixed animal veterinarian with over a decade of experience providing thoughtful, detail-oriented care to a wide range of species. Founder of Wanderwoof Pet Travel.",
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "The Ohio State University"
    }
  ],
  hasCredential: [
    {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "degree",
      name: "Doctor of Veterinary Medicine (DVM)"
    },
    {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "degree",
      name: "Master of Public Health (MPH)"
    }
  ],
  knowsAbout: [
    "Veterinary Medicine",
    "Public Health",
    "Epidemiology",
    "Pet Travel Certification",
    "USDA Export Requirements",
    "Livestock Medicine",
    "Exotic Animal Medicine"
  ]
};

// Website schema
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "Wanderwoof Pet Travel",
  description: "Expert pet travel certification service",
  publisher: {
    "@id": `${SITE_URL}/#organization`
  }
};

interface StructuredDataProps {
  page?: "home" | "about" | "pricing" | "contact" | "faq" | "services";
}

export function StructuredData({ page = "home" }: StructuredDataProps) {
  const schemas: object[] = [websiteSchema, organizationSchema];

  if (page === "home" || page === "services") {
    schemas.push(serviceSchema, faqSchema);
  }

  if (page === "about") {
    schemas.push(personSchema);
  }

  if (page === "pricing") {
    schemas.push(serviceSchema);
  }

  if (page === "faq") {
    schemas.push(faqSchema);
  }

  if (page === "contact") {
    // Add LocalBusiness schema for contact page
    schemas.push({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/contact#localbusiness`,
      name: "Wanderwoof Pet Travel",
      email: "hello@wanderwoof.com",
      address: {
        "@type": "PostalAddress",
        addressCountry: "US",
        addressRegion: "CO"
      },
      areaServed: "United States"
    });
  }

  return (
    <Helmet>
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}