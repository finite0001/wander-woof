/**
 * Document categorization utility
 * Analyzes filenames to auto-tag document types for pet travel cases
 */

export interface DocumentCategory {
  id: string;
  label: string;
  color: string; // Hex color for styling
  tailwindColor: "blue" | "green" | "purple" | "amber" | "red" | "cyan" | "pink" | "orange";
  icon: "syringe" | "shield" | "flask" | "scissors" | "id-card" | "file-text" | "clipboard" | "heart";
  priority: number; // Lower = more important
}

export const DOCUMENT_CATEGORIES: Record<string, DocumentCategory> = {
  rabies: {
    id: "rabies",
    label: "Rabies Certificate",
    color: "#ef4444",
    tailwindColor: "red",
    icon: "syringe",
    priority: 1,
  },
  favn: {
    id: "favn",
    label: "FAVN/Titer Test",
    color: "#a855f7",
    tailwindColor: "purple",
    icon: "flask",
    priority: 2,
  },
  rnatt: {
    id: "rnatt",
    label: "RNATT Declaration",
    color: "#3b82f6",
    tailwindColor: "blue",
    icon: "clipboard",
    priority: 3,
  },
  id_declaration: {
    id: "id_declaration",
    label: "ID Declaration",
    color: "#06b6d4",
    tailwindColor: "cyan",
    icon: "id-card",
    priority: 4,
  },
  vaccine: {
    id: "vaccine",
    label: "Vaccine Record",
    color: "#22c55e",
    tailwindColor: "green",
    icon: "syringe",
    priority: 5,
  },
  desexing: {
    id: "desexing",
    label: "Desexing Certificate",
    color: "#ec4899",
    tailwindColor: "pink",
    icon: "scissors",
    priority: 6,
  },
  microchip: {
    id: "microchip",
    label: "Microchip Certificate",
    color: "#f59e0b",
    tailwindColor: "amber",
    icon: "shield",
    priority: 7,
  },
  health_certificate: {
    id: "health_certificate",
    label: "Health Certificate",
    color: "#22c55e",
    tailwindColor: "green",
    icon: "heart",
    priority: 8,
  },
  import_permit: {
    id: "import_permit",
    label: "Import Permit",
    color: "#f97316",
    tailwindColor: "orange",
    icon: "file-text",
    priority: 9,
  },
  other: {
    id: "other",
    label: "Document",
    color: "#6b7280",
    tailwindColor: "blue",
    icon: "file-text",
    priority: 99,
  },
};

// Patterns for matching document types (case-insensitive)
const CATEGORY_PATTERNS: { pattern: RegExp; category: string }[] = [
  { pattern: /rabies/i, category: "rabies" },
  { pattern: /favn|titer|titre|antibody/i, category: "favn" },
  { pattern: /rnatt/i, category: "rnatt" },
  { pattern: /id[_\s-]?declaration/i, category: "id_declaration" },
  { pattern: /vaccine|vaccination|vacc|vanguard|dhpp|bordetella|lepto/i, category: "vaccine" },
  { pattern: /desex|neuter|spay|castrat/i, category: "desexing" },
  { pattern: /microchip|chip[_\s-]?cert/i, category: "microchip" },
  { pattern: /health[_\s-]?cert|vet[_\s-]?cert|usda|aphis/i, category: "health_certificate" },
  { pattern: /import[_\s-]?permit|permit/i, category: "import_permit" },
];

/**
 * Categorize a document based on its filename
 */
export function categorizeDocument(filename: string): DocumentCategory {
  const normalizedName = filename.toLowerCase();
  
  for (const { pattern, category } of CATEGORY_PATTERNS) {
    if (pattern.test(normalizedName)) {
      return DOCUMENT_CATEGORIES[category];
    }
  }
  
  return DOCUMENT_CATEGORIES.other;
}

/**
 * Categorize multiple documents and return sorted by priority
 */
export function categorizeDocuments(
  files: { name: string; [key: string]: any }[]
): { file: typeof files[0]; category: DocumentCategory }[] {
  return files
    .map((file) => ({
      file,
      category: categorizeDocument(file.name),
    }))
    .sort((a, b) => a.category.priority - b.category.priority);
}

/**
 * Get category color classes for Tailwind
 */
export function getCategoryColorClasses(color: DocumentCategory["tailwindColor"]): {
  bg: string;
  text: string;
  border: string;
} {
  const colorMap: Record<DocumentCategory["tailwindColor"], { bg: string; text: string; border: string }> = {
    blue: { bg: "bg-blue-500/10", text: "text-blue-600 dark:text-blue-400", border: "border-blue-500/20" },
    green: { bg: "bg-green-500/10", text: "text-green-600 dark:text-green-400", border: "border-green-500/20" },
    purple: { bg: "bg-purple-500/10", text: "text-purple-600 dark:text-purple-400", border: "border-purple-500/20" },
    amber: { bg: "bg-amber-500/10", text: "text-amber-600 dark:text-amber-400", border: "border-amber-500/20" },
    red: { bg: "bg-red-500/10", text: "text-red-600 dark:text-red-400", border: "border-red-500/20" },
    cyan: { bg: "bg-cyan-500/10", text: "text-cyan-600 dark:text-cyan-400", border: "border-cyan-500/20" },
    pink: { bg: "bg-pink-500/10", text: "text-pink-600 dark:text-pink-400", border: "border-pink-500/20" },
    orange: { bg: "bg-orange-500/10", text: "text-orange-600 dark:text-orange-400", border: "border-orange-500/20" },
  };
  
  return colorMap[color];
}

/**
 * Get summary of document categories for a submission
 */
export function getDocumentSummary(
  files: { name: string }[]
): { category: DocumentCategory; count: number }[] {
  const categoryCounts = new Map<string, number>();
  
  for (const file of files) {
    const category = categorizeDocument(file.name);
    categoryCounts.set(category.id, (categoryCounts.get(category.id) || 0) + 1);
  }
  
  return Array.from(categoryCounts.entries())
    .map(([id, count]) => ({
      category: DOCUMENT_CATEGORIES[id],
      count,
    }))
    .sort((a, b) => a.category.priority - b.category.priority);
}
