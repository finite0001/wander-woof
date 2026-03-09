import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, PawPrint, ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import Footer from "@/components/layout/Footer";

const NotFound = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/30">
      <SEO 
        title="Page Not Found"
        description="The page you're looking for doesn't exist. Return to Wanderwoof to continue your pet travel certification."
        noIndex
      />
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center transition-transform group-hover:scale-105">
              <PawPrint className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl text-foreground">Wanderwoof</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-md"
        >
          {/* Animated 404 */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ 
              type: "spring", 
              stiffness: 200, 
              damping: 15,
              delay: 0.1 
            }}
            className="mb-8"
          >
            <div className="relative inline-block">
              <span className="text-[10rem] font-bold text-primary/10 leading-none">
                404
              </span>
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{ 
                  y: [0, -10, 0],
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <PawPrint className="w-24 h-24 text-primary" />
              </motion.div>
            </div>
          </motion.div>

          <h1 className="text-3xl font-bold text-foreground mb-3">
            Page Not Found
          </h1>
          
          <p className="text-muted-foreground mb-8 text-lg">
            Oops! It looks like this page has wandered off. Let's get you back on track.
          </p>

          {/* Current path display */}
          <div className="bg-muted/50 rounded-lg px-4 py-2 mb-8 inline-block">
            <code className="text-sm text-muted-foreground">
              {location.pathname}
            </code>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="gap-2">
              <Link to="/">
                <Home className="w-4 h-4" />
                Go Home
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <Link to="/intake">
                <PawPrint className="w-4 h-4" />
                Start Application
              </Link>
            </Button>
          </div>

          {/* Quick links */}
          <div className="mt-12 pt-8 border-t">
            <p className="text-sm text-muted-foreground mb-4">
              Looking for something specific?
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <Link 
                to="/" 
                className="text-primary hover:underline underline-offset-4"
              >
                Homepage
              </Link>
              <Link 
                to="/intake" 
                className="text-primary hover:underline underline-offset-4"
              >
                Pet Travel Application
              </Link>
              <Link 
                to="/timeline" 
                className="text-primary hover:underline underline-offset-4"
              >
                Timeline Calculator
              </Link>
              <Link 
                to="/services" 
                className="text-primary hover:underline underline-offset-4"
              >
                Our Services
              </Link>
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
