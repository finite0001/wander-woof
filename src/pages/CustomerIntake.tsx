import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Save, Send } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FormProgress from "@/components/forms/FormProgress";
import PetInfoStep from "@/components/forms/PetInfoStep";
import OwnerInfoStep from "@/components/forms/OwnerInfoStep";
import TravelDetailsStep from "@/components/forms/TravelDetailsStep";
import DocumentUploadStep from "@/components/forms/DocumentUploadStep";
import { Button } from "@/components/ui/button";
import { useSubmissions } from "@/context/SubmissionContext";
import { parseMedicalRecords } from "@/utils/aiExtraction";
import { SEO } from "@/components/SEO";
import {
  intakeFormSchema,
  IntakeFormData,
  UploadedFile,
} from "@/types/intake";

const TOTAL_STEPS = 4;

const CustomerIntake = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { addSubmission, updateExtractedData, updateProcessingStatus } = useSubmissions();
  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);

  const form = useForm<IntakeFormData>({
    resolver: zodResolver(intakeFormSchema),
    defaultValues: {
      petName: "",
      species: undefined,
      breed: "",
      dateOfBirth: undefined,
      sex: undefined,
      isNeutered: false,
      microchipNumber: "",
      microchipDate: undefined,
      ownerName: "",
      email: "",
      phone: "",
      originAddress: "",
      destinationCountry: undefined,
      destinationAddress: "",
      travelDate: undefined,
      travelPurpose: undefined,
      travelMode: undefined,
      isDirectFlight: true,
    },
    mode: "onBlur",
  });

  // Restore saved draft on mount
  useEffect(() => {
    if (draftRestored) return;
    try {
      const saved = localStorage.getItem("wanderwoof_intake_draft");
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.formData) {
          // Convert date strings back to Date objects
          const formData = { ...draft.formData };
          if (formData.dateOfBirth) formData.dateOfBirth = new Date(formData.dateOfBirth);
          if (formData.microchipDate) formData.microchipDate = new Date(formData.microchipDate);
          if (formData.travelDate) formData.travelDate = new Date(formData.travelDate);
          form.reset(formData);
        }
        if (typeof draft.currentStep === "number") {
          setCurrentStep(draft.currentStep);
        }
        const savedDate = draft.savedAt ? new Date(draft.savedAt).toLocaleDateString() : "a previous session";
        toast.info(`Draft restored from ${savedDate}`);
      }
    } catch (e) {
      console.error("Failed to restore draft:", e);
    }
    setDraftRestored(true);
  }, [draftRestored, form]);

  const validateCurrentStep = async (): Promise<boolean> => {
    let isValid = false;
    
    switch (currentStep) {
      case 0:
        isValid = await form.trigger([
          "petName",
          "species",
          "breed",
          "dateOfBirth",
          "sex",
          "microchipNumber",
          "microchipDate",
        ]);
        break;
      case 1:
        isValid = await form.trigger(["ownerName", "email", "phone", "originAddress"]);
        break;
      case 2:
        isValid = await form.trigger(["destinationCountry", "destinationAddress", "travelDate", "travelMode"]);
        break;
      case 3:
        isValid = true; // Documents are optional
        break;
      default:
        isValid = true;
    }

    return isValid;
  };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (isValid && currentStep < TOTAL_STEPS - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSaveProgress = () => {
    const data = form.getValues();
    const savedData = {
      formData: data,
      uploadedFileNames: uploadedFiles.map((f) => f.name),
      currentStep,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem("wanderwoof_intake_draft", JSON.stringify(savedData));
    toast.success("Progress saved! You can return to complete this later.");
  };

  const handleSubmit = async (data: IntakeFormData) => {
    // Require auth before submission
    if (!user) {
      toast.error("Please log in to submit your application.");
      navigate("/auth", { state: { from: location } });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Add submission to context (now async)
      const submission = await addSubmission(data, uploadedFiles);

      console.log("=== FORM SUBMISSION DATA ===");
      console.log("Submission ID:", submission.id);
      console.log(JSON.stringify(data, null, 2));
      console.log("============================");

      // Clear saved draft
      localStorage.removeItem("wanderwoof_intake_draft");

      toast.success("Application submitted successfully!");

      // Navigate to submission received page immediately
      navigate(`/submitted?id=${submission.id}`);

      // Trigger AI extraction in background if files were uploaded
      if (uploadedFiles.length > 0) {
        const petInfo = { petName: data.petName, species: data.species };
        parseMedicalRecords(uploadedFiles, petInfo)
          .then((extractedData) => {
            updateExtractedData(submission.id, extractedData);
            console.log("=== AI EXTRACTION COMPLETE ===");
            console.log("Extracted data:", extractedData);
            console.log("==============================");
            toast.success("Medical records processed successfully!");
          })
          .catch((error) => {
            console.error("AI extraction failed:", error);
            updateProcessingStatus(submission.id, "error");
            toast.error("Failed to process medical records. Please try again later.");
          });
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <PetInfoStep form={form} />;
      case 1:
        return <OwnerInfoStep form={form} />;
      case 2:
        return <TravelDetailsStep form={form} />;
      case 3:
        return (
          <DocumentUploadStep
            files={uploadedFiles}
            onFilesChange={setUploadedFiles}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="Start Your Pet's Travel Certificate"
        description="Submit your pet's information and medical records to get a DVM-backed international travel certificate. Fast, compliant, and stress-free."
        canonical="/intake"
      />
      <Header />
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4">
          {!user && (
            <div className="max-w-3xl mx-auto mb-4">
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
                <span>You'll need to <a href="/auth" className="font-semibold underline hover:no-underline">sign in or create an account</a> before submitting.</span>
              </div>
            </div>
          )}
          <FormProgress currentStep={currentStep} totalSteps={TOTAL_STEPS} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-3xl mx-auto"
          >
            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <div className="bg-card rounded-2xl shadow-card p-6 md:p-10 min-h-[500px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {renderStep()}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between mt-6 gap-4">
                <div className="flex gap-3">
                  {currentStep > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrev}
                      className="gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Previous
                    </Button>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleSaveProgress}
                    className="gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Progress
                  </Button>

                  {currentStep < TOTAL_STEPS - 1 ? (
                    <Button
                      type="button"
                      onClick={handleNext}
                      className="gap-2"
                    >
                      Next
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      variant="hero"
                      disabled={isSubmitting}
                      className="gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="animate-spin">⏳</span>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Submit Application
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CustomerIntake;
