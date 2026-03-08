import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Mail, Printer, Share2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TimelineCalculator from "@/components/timeline/TimelineCalculator";
import { ComplianceChecklist } from "@/components/checklist/ComplianceChecklist";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { calculateTimeline, TimelineResult } from "@/utils/timelineCalculator";
import { IntakeFormData } from "@/types/intake";
import { SEO } from "@/components/SEO";
import { toast } from "sonner";

const TimelineResults = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [timeline, setTimeline] = useState<TimelineResult | null>(null);
  const [formData, setFormData] = useState<IntakeFormData | null>(null);

  useEffect(() => {
    // Try to get data from location state (passed from form)
    const state = location.state as { formData?: IntakeFormData } | null;
    
    if (state?.formData) {
      setFormData(state.formData);
      const result = calculateTimeline(
        state.formData.destinationCountry,
        state.formData.travelDate,
        state.formData.species
      );
      setTimeline(result);
    } else {
      // Fallback: try to load from localStorage
      const savedDraft = localStorage.getItem("wanderwoof_intake_draft");
      if (savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft);
          if (parsed.formData?.destinationCountry && parsed.formData?.travelDate) {
            const data = {
              ...parsed.formData,
              travelDate: new Date(parsed.formData.travelDate),
              dateOfBirth: parsed.formData.dateOfBirth ? new Date(parsed.formData.dateOfBirth) : undefined,
              microchipDate: parsed.formData.microchipDate ? new Date(parsed.formData.microchipDate) : undefined,
            };
            setFormData(data);
            const result = calculateTimeline(
              data.destinationCountry,
              data.travelDate,
              data.species || "Dog"
            );
            setTimeline(result);
          }
        } catch (e) {
          console.error("Failed to parse saved draft:", e);
        }
      }
    }
  }, [location.state]);

  const handlePrint = () => {
    window.print();
    toast.success("Printing timeline...");
  };

  const handleShare = async () => {
    if (navigator.share && timeline) {
      try {
        await navigator.share({
          title: `Pet Travel Timeline for ${timeline.country}`,
          text: `Planning pet travel to ${timeline.country}. ${timeline.milestones.length} milestones to complete.`,
          url: window.location.href,
        });
      } catch (e) {
        toast.info("Share cancelled");
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (!timeline) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 pt-24 pb-16">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-lg mx-auto text-center py-16"
            >
              <div className="rounded-full p-4 mb-4 bg-muted/50 w-fit mx-auto">
                <ArrowLeft className="h-8 w-8 text-muted-foreground" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-4">
                No Timeline Data
              </h1>
              <p className="text-muted-foreground mb-8">
                Complete the intake form first to generate your personalized travel timeline with milestones and compliance checklist.
              </p>
              <Button onClick={() => navigate("/intake")} className="gap-2">
                Start Application
              </Button>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title={`Travel Timeline for ${timeline.country}`}
        description={`Complete timeline and checklist for traveling to ${timeline.country} with your pet. ${timeline.milestones.length} milestones to complete before your trip.`}
        canonical="/timeline"
      />
      <Header />
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Back Button & Actions */}
          <div className="flex items-center justify-between mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2">
                <Printer className="w-4 h-4" />
                <span className="hidden sm:inline">Print</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare} className="gap-2">
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share</span>
              </Button>
            </div>
          </div>

          {/* Pet Info Summary */}
          {formData && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl p-6 mb-8 shadow-card"
            >
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Pet</p>
                  <p className="font-semibold text-foreground">
                    {formData.petName} ({formData.species})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Owner</p>
                  <p className="font-semibold text-foreground">{formData.ownerName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Destination</p>
                  <p className="font-semibold text-foreground">{formData.destinationCountry}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Contact</p>
                  <p className="font-semibold text-foreground">{formData.email}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Timeline & Checklist Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl p-6 md:p-10 shadow-card"
          >
            <Tabs defaultValue="timeline" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="checklist">Compliance Checklist</TabsTrigger>
              </TabsList>
              <TabsContent value="timeline">
                <TimelineCalculator timeline={timeline} />
              </TabsContent>
              <TabsContent value="checklist">
                <ComplianceChecklist
                  destinationCountry={formData?.destinationCountry || timeline.country}
                  petData={{
                    species: formData?.species,
                    petName: formData?.petName,
                    microchipNumber: formData?.microchipNumber,
                    microchipDate: formData?.microchipDate,
                  }}
                />
              </TabsContent>
            </Tabs>
          </motion.div>

          {/* Next Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 bg-primary/5 rounded-2xl p-6 border border-primary/20"
          >
            <h3 className="text-lg font-bold text-foreground mb-4">What Happens Next?</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary">1</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">Review</p>
                  <p className="text-sm text-muted-foreground">
                    Dr. Edler reviews your records within 1-2 business days
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary">2</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">Checklist</p>
                  <p className="text-sm text-muted-foreground">
                    You'll receive a personalized checklist with any missing items
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary">3</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">Certificate</p>
                  <p className="text-sm text-muted-foreground">
                    Once complete, you'll receive your signed export certificate
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* CTA */}
          <div className="text-center mt-8">
            <Button variant="outline" onClick={() => navigate("/")} className="gap-2">
              <Mail className="w-4 h-4" />
              Contact Us with Questions
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TimelineResults;
