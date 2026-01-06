import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SubmissionProvider } from "@/context/SubmissionContext";
import Index from "./pages/Index";
import CustomerIntake from "./pages/CustomerIntake";
import ReviewDashboard from "./pages/ReviewDashboard";
import TimelineResults from "./pages/TimelineResults";
import CustomerResults from "./pages/CustomerResults";
import SubmissionReceived from "./pages/SubmissionReceived";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <SubmissionProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/intake" element={<CustomerIntake />} />
            <Route path="/submitted" element={<SubmissionReceived />} />
            <Route path="/review" element={<ReviewDashboard />} />
            <Route path="/dashboard" element={<ReviewDashboard />} />
            <Route path="/timeline" element={<TimelineResults />} />
            <Route path="/results" element={<CustomerResults />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </SubmissionProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
