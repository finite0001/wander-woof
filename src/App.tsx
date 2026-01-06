import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { SubmissionProvider } from "@/context/SubmissionContext";
import { PageLoader } from "@/components/ui/loading-spinner";

// Lazy load all pages for code splitting
const Index = lazy(() => import("./pages/Index"));
const CustomerIntake = lazy(() => import("./pages/CustomerIntake"));
const ReviewDashboard = lazy(() => import("./pages/ReviewDashboard"));
const TimelineResults = lazy(() => import("./pages/TimelineResults"));
const CustomerResults = lazy(() => import("./pages/CustomerResults"));
const SubmissionReceived = lazy(() => import("./pages/SubmissionReceived"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

// Page transition wrapper
const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.2, ease: "easeOut" }}
  >
    {children}
  </motion.div>
);

// Animated routes component
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><Index /></PageWrapper>} />
        <Route path="/intake" element={<PageWrapper><CustomerIntake /></PageWrapper>} />
        <Route path="/submitted" element={<PageWrapper><SubmissionReceived /></PageWrapper>} />
        <Route path="/review" element={<PageWrapper><ReviewDashboard /></PageWrapper>} />
        <Route path="/dashboard" element={<PageWrapper><ReviewDashboard /></PageWrapper>} />
        <Route path="/timeline" element={<PageWrapper><TimelineResults /></PageWrapper>} />
        <Route path="/results" element={<PageWrapper><CustomerResults /></PageWrapper>} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <SubmissionProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <AnimatedRoutes />
          </Suspense>
        </BrowserRouter>
      </SubmissionProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
