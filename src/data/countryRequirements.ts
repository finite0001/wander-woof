export type ComplexityTier = "simple" | "moderate" | "complex";

export interface MicrochipRequirement {
  required: boolean;
  timing: string;
  standard: string;
  notes?: string;
}

export interface RabiesRequirement {
  required: boolean;
  timing: string;
  minimumAge: number; // weeks
  validityPrimary: number; // days after vaccination
  validityBooster: number; // days (often 3 years = 1095)
  waitPeriod: number; // days after vaccination before travel
  notes?: string;
}

export interface HealthCertificateRequirement {
  required: boolean;
  timing: string;
  form: string;
  validityDays: number;
  notes?: string;
}

export interface USDAEndorsementRequirement {
  required: boolean;
  timing: string;
  processingDays: string;
  notes?: string;
}

export interface RNATTRequirement {
  required: boolean;
  timing: string;
  waitPeriod: number; // days after satisfactory result
  minimumTiter: string;
  approvedLabs: string[];
  notes?: string;
}

export interface TapewormRequirement {
  required: boolean;
  timing: string;
  medication: string;
  notes?: string;
}

export interface QuarantineRequirement {
  required: boolean;
  duration: number; // days
  location: string;
  conditions?: string;
  cost?: string;
}

export interface CountryRequirement {
  country: string;
  countryCode: string;
  complexity: ComplexityTier;
  estimatedTimelineDays: number;
  importPermitRequired: boolean;
  requirements: {
    microchip: MicrochipRequirement;
    rabies: RabiesRequirement;
    healthCertificate: HealthCertificateRequirement;
    usdaEndorsement: USDAEndorsementRequirement;
    rnatt?: RNATTRequirement;
    tapeworm?: TapewormRequirement;
    additionalVaccinations?: string[];
    additionalTests?: string[];
    quarantine?: QuarantineRequirement;
  };
  specialNotes?: string[];
  usefulLinks: {
    label: string;
    url: string;
  }[];
  lastUpdated: string;
}

export const countryRequirements: Record<string, CountryRequirement> = {
  France: {
    country: "France",
    countryCode: "FR",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
        notes: "Must be implanted before or on the same day as rabies vaccination",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21, // 21 days after primary
        validityBooster: 1095, // 3 years
        waitPeriod: 21,
        notes: "Pet must be at least 12 weeks old at time of vaccination. Booster must be given within validity period of previous vaccine.",
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 (EU Health Certificate)",
        validityDays: 10,
        notes: "Valid for 10 days for entry into EU, then 4 months for travel within EU",
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate, before travel",
        processingDays: "3-5 business days",
        notes: "Submit to USDA APHIS VS office. Expedited service may be available.",
      },
    },
    specialNotes: [
      "France follows EU pet travel regulations (Regulation (EU) No 576/2013)",
      "Dogs, cats, and ferrets are covered under these requirements",
      "No breed restrictions for entry",
      "Pet passport may be issued upon arrival for future EU travel",
    ],
    usefulLinks: [
      {
        label: "USDA France Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/france",
      },
      {
        label: "EU Pet Travel Regulations",
        url: "https://food.ec.europa.eu/animals/movement-pets_en",
      },
      {
        label: "French Customs - Traveling with Pets",
        url: "https://www.douane.gouv.fr/",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  "United Kingdom": {
    country: "United Kingdom",
    countryCode: "GB",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
        notes: "15-digit pet microchip or a 10-digit microchip with a compatible reader",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 1095,
        waitPeriod: 21,
        notes: "Pet must be at least 12 weeks old. Vaccination must be after microchip implantation.",
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 or Great Britain Pet Health Certificate",
        validityDays: 10,
        notes: "Certificate valid for entry within 10 days of issue, then 4 months for onward travel to EU/NI",
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate, before travel",
        processingDays: "3-5 business days",
      },
      tapeworm: {
        required: true,
        timing: "1-5 days before arrival in UK (dogs only)",
        medication: "Praziquantel or equivalent (Echinococcus multilocularis treatment)",
        notes: "Treatment must be administered by a veterinarian and recorded on health certificate. Required for DOGS only, not cats or ferrets.",
      },
    },
    specialNotes: [
      "Post-Brexit: UK has separate pet travel rules from EU",
      "Tapeworm treatment required for dogs only (not cats or ferrets)",
      "No quarantine required if all requirements are met",
      "Assistance dogs may have additional documentation requirements",
      "Northern Ireland follows different rules (EU regulations)",
    ],
    usefulLinks: [
      {
        label: "UK Government - Bringing Pets",
        url: "https://www.gov.uk/bring-pet-to-great-britain",
      },
      {
        label: "USDA UK Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/united-kingdom",
      },
      {
        label: "APHA - Pet Travel Scheme",
        url: "https://www.gov.uk/government/organisations/animal-and-plant-health-agency",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Australia: {
    country: "Australia",
    countryCode: "AU",
    complexity: "complex",
    estimatedTimelineDays: 210,
    importPermitRequired: true,
    requirements: {
      microchip: {
        required: true,
        timing: "Before any other procedures",
        standard: "ISO 11784/11785 (15-digit)",
        notes: "Must be implanted and verified before rabies vaccination and all tests",
      },
      rabies: {
        required: true,
        timing: "Before RNATT blood draw, after microchip",
        minimumAge: 12,
        validityPrimary: 30, // Must wait 30 days after vaccination before RNATT
        validityBooster: 1095,
        waitPeriod: 180, // After satisfactory RNATT
        notes: "Primary vaccination or booster must be given at least 30 days before RNATT blood sample",
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of export",
        form: "Australian Import Permit + USDA Health Certificate",
        validityDays: 10,
        notes: "Must reference import permit number. Specific Australian format required.",
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
        notes: "Original endorsed documents required - no copies accepted",
      },
      rnatt: {
        required: true,
        timing: "At least 180 days before arrival in Australia",
        waitPeriod: 180,
        minimumTiter: "≥0.5 IU/ml",
        approvedLabs: [
          "Kansas State University Rabies Laboratory",
          "Other FAVN-approved laboratories",
        ],
        notes: "Blood sample must be taken at least 30 days after rabies vaccination. 180-day wait period begins from date of satisfactory test.",
      },
      additionalVaccinations: [
        "Core vaccinations up to date",
      ],
      additionalTests: [
        "Internal parasite treatment (within 5 days of export)",
        "External parasite treatment (within 5 days of export)",
        "Hendra virus test (horses from endemic areas - if applicable)",
      ],
      quarantine: {
        required: true,
        duration: 10,
        location: "Mickleham Post Entry Quarantine Facility (Melbourne)",
        conditions: "Minimum 10 days, may be extended if documentation incomplete",
        cost: "Approximately AUD $2,000+ depending on duration",
      },
    },
    specialNotes: [
      "Australia has some of the strictest pet import requirements globally",
      "Import permit must be obtained BEFORE beginning the process",
      "Only dogs and cats can be imported as pets (no ferrets)",
      "Certain dog breeds are banned (Pit Bulls, Japanese Tosa, etc.)",
      "Pets can only enter through Melbourne (Mickleham facility)",
      "All documentation must be originals - no copies",
      "Process typically takes 6-12 months from start to finish",
    ],
    usefulLinks: [
      {
        label: "Australian Department of Agriculture - Cats and Dogs",
        url: "https://www.agriculture.gov.au/biosecurity-trade/cats-dogs",
      },
      {
        label: "USDA Australia Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/australia",
      },
      {
        label: "BICON - Import Conditions",
        url: "https://bicon.agriculture.gov.au/BiconWeb4.0",
      },
      {
        label: "Mickleham Quarantine Facility",
        url: "https://www.agriculture.gov.au/biosecurity-trade/cats-dogs/quarantine",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Japan: {
    country: "Japan",
    countryCode: "JP",
    complexity: "complex",
    estimatedTimelineDays: 210,
    importPermitRequired: true,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
        notes: "Must be implanted before first rabies vaccination in the sequence",
      },
      rabies: {
        required: true,
        timing: "Two vaccinations required, 30+ days apart",
        minimumAge: 12,
        validityPrimary: 30, // Wait 30 days between vaccinations
        validityBooster: 1095,
        waitPeriod: 180, // After RNATT with satisfactory result
        notes: "Two rabies vaccinations required. Second vaccination given 30+ days after first. Blood test taken after second vaccination.",
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of export",
        form: "Form AC (Japanese format) + USDA endorsement",
        validityDays: 10,
        notes: "Must use official Japanese Form AC. Available from Japanese embassy or MAFF website.",
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
        notes: "Endorsement on Form AC required",
      },
      rnatt: {
        required: true,
        timing: "After second rabies vaccination, 180+ days before arrival",
        waitPeriod: 180,
        minimumTiter: "≥0.5 IU/ml",
        approvedLabs: [
          "Kansas State University Rabies Laboratory",
          "Other OIE-recognized laboratories",
        ],
        notes: "Blood drawn at least 30 days after second rabies vaccination. 180-day wait period begins from blood draw date (if result satisfactory).",
      },
      additionalTests: [
        "No additional disease testing required for dogs/cats from USA",
      ],
    },
    specialNotes: [
      "Japan has a 180-day waiting period after RNATT blood draw",
      "Advance notification (ANIPAS) required 40+ days before arrival",
      "Dogs and cats only (no ferrets)",
      "No quarantine if all requirements met",
      "If requirements not met: up to 180 days quarantine at owner's expense",
      "Pets must arrive as manifest cargo (not in cabin on some routes)",
      "Two separate rabies vaccinations required, spaced 30+ days apart",
    ],
    usefulLinks: [
      {
        label: "Japan MAFF - Animal Quarantine Service",
        url: "https://www.maff.go.jp/aqs/english/animal/dog/import-other.html",
      },
      {
        label: "USDA Japan Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/japan",
      },
      {
        label: "ANIPAS - Advance Notification",
        url: "https://www.maff.go.jp/aqs/english/animal/dog/anipas.html",
      },
      {
        label: "Form AC Download",
        url: "https://www.maff.go.jp/aqs/english/animal/dog/pdf/ac.pdf",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Ireland: {
    country: "Ireland",
    countryCode: "IE",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 1095,
        waitPeriod: 21,
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 (EU Health Certificate)",
        validityDays: 10,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
      },
    },
    specialNotes: [
      "Ireland follows EU pet travel regulations",
      "Republic of Ireland has same requirements as other EU countries",
    ],
    usefulLinks: [
      {
        label: "USDA Ireland Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/ireland",
      },
      {
        label: "Irish Government - Bringing Pets",
        url: "https://www.gov.ie/en/publication/6a7f36-pet-travel/",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Germany: {
    country: "Germany",
    countryCode: "DE",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 1095,
        waitPeriod: 21,
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 (EU Health Certificate)",
        validityDays: 10,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
      },
    },
    specialNotes: [
      "Germany follows EU pet travel regulations",
      "Certain dog breeds may have restrictions in some German states",
      "Check airline requirements for breed-specific rules",
    ],
    usefulLinks: [
      {
        label: "USDA Germany Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/germany",
      },
      {
        label: "German Customs - Pet Travel",
        url: "https://www.zoll.de/",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Spain: {
    country: "Spain",
    countryCode: "ES",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 1095,
        waitPeriod: 21,
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 (EU Health Certificate)",
        validityDays: 10,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
      },
    },
    specialNotes: [
      "Spain follows EU pet travel regulations",
      "Canary Islands have same requirements as mainland Spain",
      "Some potentially dangerous dog breeds require additional registration",
    ],
    usefulLinks: [
      {
        label: "USDA Spain Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/spain",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  "New Zealand": {
    country: "New Zealand",
    countryCode: "NZ",
    complexity: "complex",
    estimatedTimelineDays: 210,
    importPermitRequired: true,
    requirements: {
      microchip: {
        required: true,
        timing: "Before any other procedures",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "Before RNATT blood draw",
        minimumAge: 12,
        validityPrimary: 30,
        validityBooster: 1095,
        waitPeriod: 180,
        notes: "Vaccination must be current at time of export",
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of export",
        form: "New Zealand Import Permit + USDA Certificate",
        validityDays: 10,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
      },
      rnatt: {
        required: true,
        timing: "At least 180 days before arrival",
        waitPeriod: 180,
        minimumTiter: "≥0.5 IU/ml",
        approvedLabs: ["Kansas State University Rabies Laboratory"],
        notes: "Similar requirements to Australia",
      },
      additionalTests: [
        "Internal parasite treatment",
        "External parasite treatment",
        "Leptospirosis vaccination (dogs)",
      ],
      quarantine: {
        required: true,
        duration: 10,
        location: "Auckland MPI Quarantine Facility",
        conditions: "Minimum 10 days quarantine on arrival",
        cost: "Approximately NZD $1,500+ depending on duration",
      },
    },
    specialNotes: [
      "New Zealand is rabies-free and has strict biosecurity",
      "Only cats and dogs from approved countries",
      "Import permit required before starting process",
      "All pets must enter through Auckland",
    ],
    usefulLinks: [
      {
        label: "MPI - Bringing Cats and Dogs to NZ",
        url: "https://www.mpi.govt.nz/bring-send-to-nz/bringing-and-posting-items-to-nz/bringing-pets-to-nz/",
      },
      {
        label: "USDA New Zealand Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/new-zealand",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  China: {
    country: "China",
    countryCode: "CN",
    complexity: "moderate",
    estimatedTimelineDays: 60,
    importPermitRequired: true,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel, within 12 months",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 365,
        waitPeriod: 21,
        notes: "Must be administered within 12 months and at least 21 days before entry",
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA Health Certificate + Chinese Entry Permit",
        validityDays: 10,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
      },
      additionalVaccinations: [
        "Distemper",
        "Parvovirus",
        "Leptospirosis (dogs)",
      ],
      quarantine: {
        required: true,
        duration: 30,
        location: "Designated quarantine facility at port of entry",
        conditions: "7-30 days depending on city. Some cities allow home quarantine after 7 days.",
        cost: "Varies by city (¥500-2000+ per day)",
      },
    },
    specialNotes: [
      "Requirements vary significantly by city of entry",
      "Beijing, Shanghai, Guangzhou have different local rules",
      "One pet per person limit in most cities",
      "Entry permit from Chinese embassy/consulate required",
      "Breed restrictions in many cities",
      "Quarantine duration varies: 7-30 days depending on location",
    ],
    usefulLinks: [
      {
        label: "USDA China Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/china",
      },
      {
        label: "Chinese Embassy - Pet Import",
        url: "http://www.china-embassy.org/",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Singapore: {
    country: "Singapore",
    countryCode: "SG",
    complexity: "complex",
    estimatedTimelineDays: 210,
    importPermitRequired: true,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "Before RNATT blood draw",
        minimumAge: 12,
        validityPrimary: 30,
        validityBooster: 1095,
        waitPeriod: 180,
      },
      healthCertificate: {
        required: true,
        timing: "Within 7 days of travel",
        form: "Singapore AVS Veterinary Health Certificate",
        validityDays: 7,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
      },
      rnatt: {
        required: true,
        timing: "At least 180 days before arrival",
        waitPeriod: 180,
        minimumTiter: "≥0.5 IU/ml",
        approvedLabs: ["Kansas State University Rabies Laboratory"],
      },
      additionalTests: [
        "Ehrlichia canis test (dogs)",
        "Heartworm test (dogs)",
        "Internal/external parasite treatment",
      ],
    },
    specialNotes: [
      "Singapore classifies USA as Category C country",
      "Minimum 180-day wait after satisfactory RNATT",
      "Import license from AVS (NParks) required",
      "Cats and dogs only (limited breeds allowed)",
      "Some dog breeds banned (Pit Bulls, Akitas, etc.)",
    ],
    usefulLinks: [
      {
        label: "Singapore NParks - Bringing Pets",
        url: "https://www.nparks.gov.sg/avs/pets/bringing-animals-into-singapore-and-டransiting/bringing-in-and-transiting-dogs-and-cats/",
      },
      {
        label: "USDA Singapore Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/singapore",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Philippines: {
    country: "Philippines",
    countryCode: "PH",
    complexity: "moderate",
    estimatedTimelineDays: 60,
    importPermitRequired: true,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
        notes: "Strongly recommended, may be required for return to USA",
      },
      rabies: {
        required: true,
        timing: "At least 30 days before travel",
        minimumAge: 12,
        validityPrimary: 30,
        validityBooster: 365,
        waitPeriod: 30,
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA Health Certificate",
        validityDays: 10,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
      },
      additionalVaccinations: [
        "Distemper (dogs)",
        "Hepatitis (dogs)",
        "Parvovirus (dogs)",
        "Leptospirosis (dogs)",
        "Feline panleukopenia (cats)",
      ],
    },
    specialNotes: [
      "Import permit from Bureau of Animal Industry (BAI) required",
      "Quarantine may be required upon arrival",
      "Health certificate must be authenticated by Philippine embassy",
    ],
    usefulLinks: [
      {
        label: "USDA Philippines Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/philippines",
      },
      {
        label: "BAI - Bureau of Animal Industry",
        url: "https://bai.gov.ph/",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Mexico: {
    country: "Mexico",
    countryCode: "MX",
    complexity: "simple",
    estimatedTimelineDays: 21,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: false,
        timing: "Recommended but not required",
        standard: "ISO 11784/11785 (15-digit)",
        notes: "Recommended for identification purposes",
      },
      rabies: {
        required: true,
        timing: "At least 15 days before travel, within 12 months",
        minimumAge: 12,
        validityPrimary: 15,
        validityBooster: 365,
        waitPeriod: 15,
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 or bilingual certificate",
        validityDays: 10,
        notes: "Must show pet is free from clinical signs of disease",
      },
      usdaEndorsement: {
        required: false,
        timing: "Not required for Mexico",
        processingDays: "N/A",
        notes: "USDA endorsement NOT required for pet travel to Mexico",
      },
    },
    specialNotes: [
      "One of the easiest destinations for US pet travelers",
      "No USDA endorsement required",
      "Certificate must show pet is healthy and free of parasites",
      "Check airline requirements separately",
    ],
    usefulLinks: [
      {
        label: "USDA Mexico Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/mexico",
      },
      {
        label: "SENASICA - Pet Import",
        url: "https://www.gob.mx/senasica",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  Canada: {
    country: "Canada",
    countryCode: "CA",
    complexity: "simple",
    estimatedTimelineDays: 21,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: false,
        timing: "Recommended but not required",
        standard: "ISO 11784/11785 (15-digit)",
        notes: "Not required but recommended for identification",
      },
      rabies: {
        required: true,
        timing: "At least 30 days before travel if first vaccination",
        minimumAge: 12,
        validityPrimary: 30,
        validityBooster: 1095,
        waitPeriod: 0, // No wait for boosters
        notes: "Puppies under 3 months may be exempt. Current booster = no wait.",
      },
      healthCertificate: {
        required: false,
        timing: "Not required for dogs from USA",
        form: "None required",
        validityDays: 0,
        notes: "Rabies certificate is sufficient for most dogs/cats",
      },
      usdaEndorsement: {
        required: false,
        timing: "Not required",
        processingDays: "N/A",
      },
    },
    specialNotes: [
      "One of the easiest destinations for US pets",
      "Only rabies vaccination certificate required for dogs 3+ months",
      "Puppies under 3 months: different rules apply",
      "Commercial dogs have different requirements",
      "Pit bull type dogs banned in Ontario",
    ],
    usefulLinks: [
      {
        label: "CFIA - Importing Pets",
        url: "https://inspection.canada.ca/animal-health/terrestrial-animals/imports/pets/eng/",
      },
      {
        label: "USDA Canada Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/canada",
      },
    ],
    lastUpdated: "2024-01-01",
  },

  "Costa Rica": {
    country: "Costa Rica",
    countryCode: "CR",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: true,
    requirements: {
      microchip: {
        required: false,
        timing: "Recommended",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "At least 30 days before travel, within 12 months",
        minimumAge: 12,
        validityPrimary: 30,
        validityBooster: 365,
        waitPeriod: 30,
      },
      healthCertificate: {
        required: true,
        timing: "Within 14 days of travel",
        form: "USDA APHIS Health Certificate",
        validityDays: 14,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate",
        processingDays: "3-5 business days",
      },
      additionalVaccinations: [
        "DHPP (dogs)",
        "FVRCP (cats)",
      ],
    },
    specialNotes: [
      "Import permit from SENASA required",
      "Certificate must be authenticated by Costa Rican consulate",
      "Two pets maximum per person",
    ],
    usefulLinks: [
      {
        label: "USDA Costa Rica Pet Travel",
        url: "https://www.aphis.usda.gov/pet-travel/costa-rica",
      },
      {
        label: "SENASA Costa Rica",
        url: "https://www.senasa.go.cr/",
      },
    ],
    lastUpdated: "2024-01-01",
  },
  Portugal: {
    country: "Portugal",
    countryCode: "PT",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
        notes: "Must be implanted before or on the same day as rabies vaccination",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 1095,
        waitPeriod: 21,
        notes: "Pet must be at least 12 weeks old at time of vaccination.",
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 (EU Health Certificate)",
        validityDays: 10,
        notes: "Valid for 10 days for entry into EU, then 4 months for travel within EU",
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate, before travel",
        processingDays: "3-5 business days",
      },
    },
    specialNotes: [
      "EU member state — standard EU pet travel rules apply",
      "No tapeworm treatment required for entry from US",
    ],
    usefulLinks: [
      { label: "USDA Portugal Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/us-to-another-country-export/pet-travel-us-portugal" },
      { label: "DGAV Portugal", url: "https://www.dgav.pt/" },
    ],
    lastUpdated: "2024-01-01",
  },
  Finland: {
    country: "Finland",
    countryCode: "FI",
    complexity: "moderate",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 1095,
        waitPeriod: 21,
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 (EU Health Certificate)",
        validityDays: 10,
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate, before travel",
        processingDays: "3-5 business days",
      },
      tapeworm: {
        required: true,
        timing: "1-5 days before entry (dogs only)",
        medication: "Praziquantel or equivalent",
        notes: "Dogs must be treated for Echinococcus multilocularis tapeworm before entry into Finland",
      },
    },
    specialNotes: [
      "EU member state — standard EU pet travel rules apply",
      "Tapeworm treatment required for dogs (not cats or ferrets)",
    ],
    usefulLinks: [
      { label: "USDA Finland Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/us-to-another-country-export/pet-travel-us-finland" },
      { label: "Finnish Food Authority", url: "https://www.ruokavirasto.fi/en/animals/import-and-export/eu-countries/dogs-cats-and-ferrets/" },
    ],
    lastUpdated: "2024-01-01",
  },
  Norway: {
    country: "Norway",
    countryCode: "NO",
    complexity: "moderate",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 1095,
        waitPeriod: 21,
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 (EU Health Certificate)",
        validityDays: 10,
        notes: "Norway follows EU pet travel rules as an EEA member",
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate, before travel",
        processingDays: "3-5 business days",
      },
      tapeworm: {
        required: true,
        timing: "1-5 days before entry (dogs only)",
        medication: "Praziquantel or equivalent",
        notes: "Dogs must be treated for Echinococcus multilocularis tapeworm before entry into Norway",
      },
    },
    specialNotes: [
      "EEA member — follows EU pet travel rules",
      "Tapeworm treatment required for dogs",
    ],
    usefulLinks: [
      { label: "USDA Norway Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/us-to-another-country-export/pet-travel-us-norway" },
      { label: "Mattilsynet Norway", url: "https://www.mattilsynet.no/language/english/animals/pets" },
    ],
    lastUpdated: "2024-01-01",
  },
  Italy: {
    country: "Italy",
    countryCode: "IT",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: {
        required: true,
        timing: "Before rabies vaccination",
        standard: "ISO 11784/11785 (15-digit)",
      },
      rabies: {
        required: true,
        timing: "At least 21 days before travel",
        minimumAge: 12,
        validityPrimary: 21,
        validityBooster: 1095,
        waitPeriod: 21,
      },
      healthCertificate: {
        required: true,
        timing: "Within 10 days of travel",
        form: "USDA APHIS Form 7001 (EU Health Certificate)",
        validityDays: 10,
        notes: "Valid for 10 days for entry into EU, then 4 months for travel within EU",
      },
      usdaEndorsement: {
        required: true,
        timing: "After veterinary certificate, before travel",
        processingDays: "3-5 business days",
      },
    },
    specialNotes: [
      "EU member state — standard EU pet travel rules apply",
      "Maximum 5 pets per person",
    ],
    usefulLinks: [
      { label: "USDA Italy Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/us-to-another-country-export/pet-travel-us-italy" },
      { label: "Italian Ministry of Health", url: "https://www.salute.gov.it/portale/temi/p2_4.jsp?lingua=english&area=sanitaAnimale" },
    ],
    lastUpdated: "2024-01-01",
  },

  Netherlands: {
    country: "Netherlands",
    countryCode: "NL",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 21 days before travel", minimumAge: 12, validityPrimary: 21, validityBooster: 1095, waitPeriod: 21 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA APHIS Form 7001 (EU Health Certificate)", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["EU member state — standard EU pet travel rules apply"],
    usefulLinks: [{ label: "USDA Netherlands Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/netherlands" }],
    lastUpdated: "2024-01-01",
  },

  Belgium: {
    country: "Belgium",
    countryCode: "BE",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 21 days before travel", minimumAge: 12, validityPrimary: 21, validityBooster: 1095, waitPeriod: 21 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA APHIS Form 7001 (EU Health Certificate)", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["EU member state — standard EU pet travel rules apply"],
    usefulLinks: [{ label: "USDA Belgium Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/belgium" }],
    lastUpdated: "2024-01-01",
  },

  Austria: {
    country: "Austria",
    countryCode: "AT",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 21 days before travel", minimumAge: 12, validityPrimary: 21, validityBooster: 1095, waitPeriod: 21 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA APHIS Form 7001 (EU Health Certificate)", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["EU member state — standard EU pet travel rules apply"],
    usefulLinks: [{ label: "USDA Austria Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/austria" }],
    lastUpdated: "2024-01-01",
  },

  Greece: {
    country: "Greece",
    countryCode: "GR",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 21 days before travel", minimumAge: 12, validityPrimary: 21, validityBooster: 1095, waitPeriod: 21 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA APHIS Form 7001 (EU Health Certificate)", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["EU member state — standard EU pet travel rules apply"],
    usefulLinks: [{ label: "USDA Greece Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/greece" }],
    lastUpdated: "2024-01-01",
  },

  Sweden: {
    country: "Sweden",
    countryCode: "SE",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 21 days before travel", minimumAge: 12, validityPrimary: 21, validityBooster: 1095, waitPeriod: 21 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA APHIS Form 7001 (EU Health Certificate)", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["EU member state — standard EU pet travel rules apply"],
    usefulLinks: [{ label: "USDA Sweden Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/sweden" }],
    lastUpdated: "2024-01-01",
  },

  Denmark: {
    country: "Denmark",
    countryCode: "DK",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 21 days before travel", minimumAge: 12, validityPrimary: 21, validityBooster: 1095, waitPeriod: 21 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA APHIS Form 7001 (EU Health Certificate)", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["EU member state — standard EU pet travel rules apply"],
    usefulLinks: [{ label: "USDA Denmark Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/denmark" }],
    lastUpdated: "2024-01-01",
  },

  Switzerland: {
    country: "Switzerland",
    countryCode: "CH",
    complexity: "simple",
    estimatedTimelineDays: 30,
    importPermitRequired: false,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 21 days before travel", minimumAge: 12, validityPrimary: 21, validityBooster: 1095, waitPeriod: 21 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA APHIS Form 7001 (EU Health Certificate)", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["Switzerland follows EU pet travel regulations as part of Schengen area"],
    usefulLinks: [{ label: "USDA Switzerland Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/switzerland" }],
    lastUpdated: "2024-01-01",
  },

  Thailand: {
    country: "Thailand",
    countryCode: "TH",
    complexity: "moderate",
    estimatedTimelineDays: 45,
    importPermitRequired: true,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 21 days before travel", minimumAge: 12, validityPrimary: 21, validityBooster: 365, waitPeriod: 21 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA Health Certificate", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["Import permit from DLD required", "Maximum 2 pets per person"],
    usefulLinks: [{ label: "USDA Thailand Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/thailand" }],
    lastUpdated: "2024-01-01",
  },

  "South Korea": {
    country: "South Korea",
    countryCode: "KR",
    complexity: "moderate",
    estimatedTimelineDays: 45,
    importPermitRequired: false,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 30 days before travel", minimumAge: 12, validityPrimary: 30, validityBooster: 365, waitPeriod: 30 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA Health Certificate", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["Health certificate must be endorsed by Korean embassy", "Quarantine inspection at airport"],
    usefulLinks: [{ label: "USDA South Korea Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/south-korea" }],
    lastUpdated: "2024-01-01",
  },

  Taiwan: {
    country: "Taiwan",
    countryCode: "TW",
    complexity: "moderate",
    estimatedTimelineDays: 60,
    importPermitRequired: true,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 30 days before travel, within 12 months", minimumAge: 12, validityPrimary: 30, validityBooster: 365, waitPeriod: 30 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA Health Certificate + Taiwan Import Permit", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["Import permit from BAPHIQ required", "Quarantine may be required"],
    usefulLinks: [{ label: "USDA Taiwan Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/taiwan" }],
    lastUpdated: "2024-01-01",
  },

  "Hong Kong": {
    country: "Hong Kong",
    countryCode: "HK",
    complexity: "moderate",
    estimatedTimelineDays: 45,
    importPermitRequired: true,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 30 days before travel", minimumAge: 12, validityPrimary: 30, validityBooster: 365, waitPeriod: 30 },
      healthCertificate: { required: true, timing: "Within 14 days of travel", form: "USDA Health Certificate + HK Special Permit", validityDays: 14 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["Special permit from AFCD required", "No quarantine for pets from USA if requirements met"],
    usefulLinks: [{ label: "USDA Hong Kong Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/hong-kong" }],
    lastUpdated: "2024-01-01",
  },

  Israel: {
    country: "Israel",
    countryCode: "IL",
    complexity: "moderate",
    estimatedTimelineDays: 45,
    importPermitRequired: true,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 30 days before travel, within 12 months", minimumAge: 12, validityPrimary: 30, validityBooster: 365, waitPeriod: 30 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA Health Certificate", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["Import permit from Veterinary Services required", "Certain breeds restricted"],
    usefulLinks: [{ label: "USDA Israel Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/israel" }],
    lastUpdated: "2024-01-01",
  },

  "United Arab Emirates": {
    country: "United Arab Emirates",
    countryCode: "AE",
    complexity: "moderate",
    estimatedTimelineDays: 45,
    importPermitRequired: true,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 30 days before travel, within 12 months", minimumAge: 12, validityPrimary: 30, validityBooster: 365, waitPeriod: 30 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA Health Certificate + UAE Import Permit", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["Import permit from MOCCAE required", "Certificate must be attested by UAE embassy"],
    usefulLinks: [{ label: "USDA UAE Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/united-arab-emirates" }],
    lastUpdated: "2024-01-01",
  },

  "South Africa": {
    country: "South Africa",
    countryCode: "ZA",
    complexity: "moderate",
    estimatedTimelineDays: 60,
    importPermitRequired: true,
    requirements: {
      microchip: { required: true, timing: "Before rabies vaccination", standard: "ISO 11784/11785 (15-digit)" },
      rabies: { required: true, timing: "At least 30 days before travel, within 12 months", minimumAge: 12, validityPrimary: 30, validityBooster: 365, waitPeriod: 30 },
      healthCertificate: { required: true, timing: "Within 10 days of travel", form: "USDA Health Certificate + SA Import Permit", validityDays: 10 },
      usdaEndorsement: { required: true, timing: "After veterinary certificate", processingDays: "3-5 business days" },
    },
    specialNotes: ["Import permit from DALRRD required", "Quarantine inspection at port of entry"],
    usefulLinks: [{ label: "USDA South Africa Pet Travel", url: "https://www.aphis.usda.gov/pet-travel/south-africa" }],
    lastUpdated: "2024-01-01",
  },
};

// Helper functions
export function getCountryRequirement(country: string): CountryRequirement | undefined {
  return countryRequirements[country];
}

export function getAllCountries(): string[] {
  return Object.keys(countryRequirements);
}

export function getCountriesByComplexity(complexity: ComplexityTier): CountryRequirement[] {
  return Object.values(countryRequirements).filter((c) => c.complexity === complexity);
}

export function requiresRNATT(country: string): boolean {
  const req = countryRequirements[country];
  return req?.requirements.rnatt?.required ?? false;
}

export function requiresQuarantine(country: string): boolean {
  const req = countryRequirements[country];
  return req?.requirements.quarantine?.required ?? false;
}

export function requiresTapeworm(country: string): boolean {
  const req = countryRequirements[country];
  return req?.requirements.tapeworm?.required ?? false;
}
