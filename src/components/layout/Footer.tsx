import { forwardRef } from "react";
import { PawPrint, Heart } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = forwardRef<HTMLElement>((_, ref) => {
  return (
    <footer ref={ref} className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <PawPrint className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">Wanderwoof</span>
          </div>

          <p className="text-sm text-muted-foreground flex items-center gap-1">
            © {new Date().getFullYear()} Wanderwoof Pet Travel • Made with <Heart className="w-4 h-4 text-accent fill-accent" /> by Dr. Susan Edler, DVM
          </p>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
            <Link to="/services" className="hover:text-foreground transition-colors">Services</Link>
            <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col md:flex-row items-center justify-center gap-4 text-sm text-muted-foreground">
          <span className="text-xs font-medium text-muted-foreground/70">Official Resources:</span>
          <a 
            href="https://www.aphis.usda.gov/pet-travel" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            USDA Pet Travel
          </a>
          <a 
            href="https://www.aphis.usda.gov/aphis/pet-travel/vet-endorsement" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            APHIS Endorsement
          </a>
          <a 
            href="https://www.aphis.usda.gov/aphis/pet-travel/by-country" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Country Requirements
          </a>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = "Footer";

export default Footer;
