import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: "website" | "article";
  noIndex?: boolean;
  keywords?: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

const DEFAULT_TITLE = "Wanderwoof - Expert Pet Travel Certification";
const DEFAULT_DESCRIPTION = "Get DVM-backed international travel certificates for your pet. Expert veterinary review of medical records and compliant export health documentation for 14+ countries.";
const DEFAULT_OG_IMAGE = "https://lovable.dev/opengraph-image-p98pqg.png";
const DEFAULT_KEYWORDS = "pet travel certificate, international pet travel, USDA export health certificate, pet export documentation, veterinary travel certificate, dog travel abroad, cat international travel";
const SITE_URL = "https://wanderwoof.com";

export function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
  noIndex = false,
  keywords = DEFAULT_KEYWORDS,
  author = "Dr. Susan Edler, DVM",
  publishedTime,
  modifiedTime,
}: SEOProps) {
  const fullTitle = title ? `${title} | Wanderwoof` : DEFAULT_TITLE;
  const canonicalUrl = canonical ? `${SITE_URL}${canonical}` : undefined;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author} />
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="Wanderwoof Pet Travel" />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@Wanderwoof" />
      <meta name="twitter:creator" content="@Wanderwoof" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      
      {/* Additional SEO */}
      <meta name="revisit-after" content="7 days" />
      <meta name="language" content="EN" />
    </Helmet>
  );
}
