import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { format } from "date-fns";
import {
  CheckCircle,
  Clock,
  Mail,
  FileText,
  ArrowRight,
  Calendar,
  PawPrint,
  MapPin,
  Home,
  ClipboardList,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useSubmissions, Submission } from "@/context/SubmissionContext";

const SubmissionReceived = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const submissionId = searchParams.get("id");
  const { getSubmission } = useSubmissions();

  const submission = submissionId ? getSubmission(submissionId) : undefined;

  // If no submission found, redirect to intake
  useEffect(() => {
    if (submissionId && !submission) {
      // Give a moment for context to load from localStorage
      const timer = setTimeout(() => {
        if (!getSubmission(submissionId)) {
          navigate("/intake");
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [submissionId, submission, getSubmission, navigate]);

  if (!submission) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Loading submission...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const nextSteps = [
    {
      step: 1,
      title: "Review by Dr. Edler",
      description: "Your submission will be reviewed within 1-2 business days",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      step: 2,
      title: "Personalized Checklist",
      description: "You will receive a detailed checklist of any missing requirements",
      icon: <ClipboardList className="h-5 w-5" />,
    },
    {
      step: 3,
      title: "Email Notification",
      description: "We will email you at " + submission.ownerEmail + " with next steps",
      icon: <Mail className="h-5 w-5" />,
    },
    {
      step: 4,
      title: "Final Certificate",
      description: "Once complete, you will receive your signed export certificate",
      icon: <CheckCircle className="h-5 w-5" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle className="h-10 w-10 text-emerald-600" />
            </motion.div>

            <h1 className="text-3xl font-bold text-foreground mb-2">
              Submission Received!
            </h1>
            <p className="text-muted-foreground text-lg">
              Thank you for submitting {submission.petName}&apos;s travel documents
            </p>
          </motion.div>

          {/* Submission Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="mb-8">
              <CardContent className="pt-6">
                {/* Submission ID */}
                <div className="flex items-center justify-between mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div>
                    <p className="text-sm text-muted-foreground">Submission ID</p>
                    <p className="text-xl font-mono font-bold text-primary">
                      {submission.id}
                    </p>
                  </div>
                  <Badge variant="default" className="bg-emerald-600">
                    New
                  </Badge>
                </div>

                <Separator className="my-4" />

                {/* Pet & Travel Info */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <PawPrint className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Pet</p>
                      <p className="font-medium text-foreground">
                        {submission.petName} ({submission.petSpecies})
                      </p>
                      <p className="text-sm text-muted-foreground">{submission.petBreed}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Destination</p>
                      <p className="font-medium text-foreground">
                        {submission.destinationCountry}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Calendar className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Travel Date</p>
                      <p className="font-medium text-foreground">
                        {format(submission.travelDate, "MMMM d, yyyy")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Documents</p>
                      <p className="font-medium text-foreground">
                        {submission.uploadedFiles.length} file{submission.uploadedFiles.length !== 1 ? "s" : ""} uploaded
                      </p>
                    </div>
                  </div>
                </div>

                <Separator className="my-4" />

                {/* Submitted At */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Submitted on {format(submission.createdAt, "MMMM d, yyyy 'at' h:mm a")}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* What Happens Next */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="mb-8">
              <CardContent className="pt-6">
                <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
                  <ArrowRight className="h-5 w-5 text-primary" />
                  What Happens Next
                </h2>

                <div className="space-y-4">
                  {nextSteps.map((item, index) => (
                    <motion.div
                      key={item.step}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="flex gap-4"
                    >
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          {item.icon}
                        </div>
                        {index < nextSteps.length - 1 && (
                          <div className="w-0.5 flex-1 bg-border mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <h3 className="font-medium text-foreground">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Expected Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="mb-8 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-amber-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-amber-800 dark:text-amber-400">
                      Expected Timeline
                    </h3>
                    <p className="text-sm text-amber-700 dark:text-amber-500 mt-1">
                      Initial review: 1-2 business days<br />
                      Complete package: Depends on missing requirements<br />
                      Final certificate: Within 10 days of travel
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Button
              variant="outline"
              onClick={() => navigate("/")}
              className="gap-2"
            >
              <Home className="h-4 w-4" />
              Return Home
            </Button>
            <Button
              onClick={() => navigate(`/results?id=${submission.id}`)}
              className="gap-2"
            >
              <FileText className="h-4 w-4" />
              View Your Results
            </Button>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center mt-8"
          >
            <p className="text-sm text-muted-foreground">
              Questions? Contact us at{" "}
              <a href="mailto:susan@wanderwoof.com" className="text-primary hover:underline">
                susan@wanderwoof.com
              </a>
              {" "}or call{" "}
              <a href="tel:+15551234567" className="text-primary hover:underline">
                (555) 123-4567
              </a>
            </p>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SubmissionReceived;
