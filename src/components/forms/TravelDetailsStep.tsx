import { UseFormReturn } from "react-hook-form";
import { format, addDays, differenceInDays } from "date-fns";
import { CalendarIcon, AlertTriangle, Globe } from "lucide-react";
import { IntakeFormData, DESTINATION_COUNTRIES, TRAVEL_PURPOSES } from "@/types/intake";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface TravelDetailsStepProps {
  form: UseFormReturn<IntakeFormData>;
}

const TravelDetailsStep = ({ form }: TravelDetailsStepProps) => {
  const { formState: { errors }, setValue, watch } = form;
  const travelDate = watch("travelDate");
  const destinationCountry = watch("destinationCountry");
  const travelPurpose = watch("travelPurpose");

  const daysUntilTravel = travelDate ? differenceInDays(travelDate, new Date()) : null;
  const showTimelineWarning = daysUntilTravel !== null && daysUntilTravel < 60 && daysUntilTravel >= 30;
  const showUrgentWarning = daysUntilTravel !== null && daysUntilTravel < 30;

  // Complex countries that need extra time
  const complexCountries = ["Australia", "New Zealand", "Japan", "Singapore", "China"];
  const isComplexCountry = destinationCountry && complexCountries.includes(destinationCountry);

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground">Travel Details</h2>
        <p className="text-muted-foreground mt-1">Where and when is your pet traveling?</p>
      </div>

      <div className="space-y-6 max-w-xl mx-auto">
        {/* Destination Country */}
        <div className="space-y-2">
          <Label>Destination Country *</Label>
          <Select
            value={destinationCountry}
            onValueChange={(value) => setValue("destinationCountry", value as typeof DESTINATION_COUNTRIES[number])}
          >
            <SelectTrigger className={cn(errors.destinationCountry && "border-destructive")}>
              <Globe className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Select destination country" />
            </SelectTrigger>
            <SelectContent className="bg-popover">
              {DESTINATION_COUNTRIES.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                  {complexCountries.includes(country) && (
                    <span className="ml-2 text-xs text-muted-foreground">(Complex)</span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.destinationCountry && (
            <p className="text-sm text-destructive">{errors.destinationCountry.message}</p>
          )}
          {isComplexCountry && (
            <p className="text-xs text-accent">
              ⚠️ {destinationCountry} has complex requirements including multi-step verification
            </p>
          )}
        </div>

        {/* Travel Date */}
        <div className="space-y-2">
          <Label>Travel Date *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !travelDate && "text-muted-foreground",
                  errors.travelDate && "border-destructive"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {travelDate ? format(travelDate, "PPP") : "Select travel date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-popover" align="start">
              <Calendar
                mode="single"
                selected={travelDate}
                onSelect={(date) => setValue("travelDate", date as Date)}
                disabled={(date) => date < addDays(new Date(), 1)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.travelDate && (
            <p className="text-sm text-destructive">{errors.travelDate.message}</p>
          )}
          {daysUntilTravel !== null && daysUntilTravel >= 30 && (
            <p className="text-xs text-muted-foreground">
              {daysUntilTravel} days until travel
            </p>
          )}
        </div>

        {/* Timeline Warnings */}
        {showUrgentWarning && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Urgent:</strong> Travel date is less than 30 days away. This may not allow 
              sufficient time for all certification requirements.
            </AlertDescription>
          </Alert>
        )}

        {showTimelineWarning && (
          <Alert className="border-accent/50 bg-accent/10">
            <AlertTriangle className="h-4 w-4 text-accent" />
            <AlertDescription className="text-foreground">
              <strong>Notice:</strong> Travel date is less than 60 days away. Some countries 
              require earlier preparation. We'll prioritize your application.
            </AlertDescription>
          </Alert>
        )}

        {/* Purpose of Travel */}
        <div className="space-y-2">
          <Label>Purpose of Travel (Optional)</Label>
          <Select
            value={travelPurpose || ""}
            onValueChange={(value) => setValue("travelPurpose", value as typeof TRAVEL_PURPOSES[number])}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select purpose (optional)" />
            </SelectTrigger>
            <SelectContent className="bg-popover">
              {TRAVEL_PURPOSES.map((purpose) => (
                <SelectItem key={purpose} value={purpose}>
                  {purpose}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            This helps us provide relevant guidance for your situation
          </p>
        </div>
      </div>
    </div>
  );
};

export default TravelDetailsStep;
