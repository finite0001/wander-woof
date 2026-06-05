import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider, QueryCache } from "@tanstack/react-query";
import { toast } from "sonner";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ThemeProvider } from "next-themes";
import { SubmissionProvider } from "@/context/SubmissionContext";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PageLoader } from "@/components/ui/loading-spinner";

// Lazy load all pages for code splitting
const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const CustomerIntake = lazy(() => import("./pages/CustomerIntake"));
const ReviewDashboard = lazy(() => import("./pages/ReviewDashboard"));
const UnifiedDashboard = lazy(() => import("./pages/UnifiedDashboard"));
const MySubmissions = lazy(() => import("./pages/MySubmissions"));
const TimelineResults = lazy(() => import("./pages/TimelineResults"));
const CustomerResults = lazy(() => import("./pages/CustomerResults"));
const SubmissionReceived = lazy(() => import("./pages/SubmissionReceived"));
const RegulationMonitor = lazy(() => import("./pages/RegulationMonitor"));
const ConversationsPage = lazy(() => import("./pages/ConversationsPage"));
const ConversationDetailPage = lazy(() => import("./pages/ConversationDetailPage"));
const TemplatesPage = lazy(() => import("./pages/TemplatesPage"));
const TicketsPage = lazy(() => import("./pages/TicketsPage"));
const CampaignsPage = lazy(() => import("./pages/CampaignsPage"));
const ContactMessagesPage = lazy(() => import("./pages/ContactMessagesPage"));
const Pricing = lazy(() => import("./pages/Pricing"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Services = lazy(() => import("./pages/Services"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  // Surface query failures to the user instead of rendering a silent blank/empty state.
  queryCache: new QueryCache({
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : "Something went wrong loading data.";
      toast.error(message);
    },
  }),
});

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
        <Route path="/auth" element={<PageWrapper><Auth /></PageWrapper>} />
        <Route path="/reset-password" element={<PageWrapper><ResetPassword /></PageWrapper>} />
        <Route path="/intake" element={
          <ProtectedRoute>
            <PageWrapper><CustomerIntake /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/submitted" element={<PageWrapper><SubmissionReceived /></PageWrapper>} />
        <Route path="/review" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><ReviewDashboard /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><ReviewDashboard /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/monitor" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><RegulationMonitor /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/unified" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><UnifiedDashboard /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/comms" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><ConversationsPage /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/comms/:id" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><ConversationDetailPage /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/comms/templates" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><TemplatesPage /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/comms/tickets" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><TicketsPage /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/comms/campaigns" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><CampaignsPage /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/admin/contact-messages" element={
          <ProtectedRoute requireAdmin>
            <PageWrapper><ContactMessagesPage /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/my-submissions" element={
          <ProtectedRoute>
            <PageWrapper><MySubmissions /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/timeline" element={<PageWrapper><TimelineResults /></PageWrapper>} />
        <Route path="/pricing" element={<PageWrapper><Pricing /></PageWrapper>} />
        <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
        <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
        <Route path="/services" element={<PageWrapper><Services /></PageWrapper>} />
        <Route path="/privacy" element={<PageWrapper><PrivacyPolicy /></PageWrapper>} />
        <Route path="/terms" element={<PageWrapper><TermsOfService /></PageWrapper>} />
        <Route path="/results" element={
          <ProtectedRoute>
            <PageWrapper><CustomerResults /></PageWrapper>
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <PageWrapper><ProfilePage /></PageWrapper>
          </ProtectedRoute>
        } />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <AuthProvider>
          <SubmissionProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Suspense fallback={<PageLoader />}>
                <AnimatedRoutes />
              </Suspense>
            </BrowserRouter>
          </SubmissionProvider>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
