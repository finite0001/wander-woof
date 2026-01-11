import { UseFormReturn } from "react-hook-form";
import { format, addDays, differenceInDays } from "date-fns";
import { CalendarIcon, AlertTriangle, Globe, MapPin, Plane, Car, Ship, PlaneTakeoff, PlaneLanding, Package, Briefcase, Dog } from "lucide-react";
import { IntakeFormData, DESTINATION_COUNTRIES, TRAVEL_PURPOSES, TRAVEL_MODES, TRAVEL_TYPES } from "@/types/intake";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import TimelineCalculator from "@/components/timeline/TimelineCalculator";
import { calculateTimeline, getCountryInfo } from "@/utils/timelineCalculator";

const travelTypeInfo = {
  cabin: { label: "In-Cabin", icon: Dog, description: "Pet travels in cabin with you" },
  cargo: { label: "Cargo", icon: Package, description: "Pet travels in pressurized cargo hold" },
  checked_baggage: { label: "Checked Baggage", icon: Briefcase, description: "Pet checked as excess baggage" },
};

interface TravelDetailsStepProps {
  form: UseFormReturn<IntakeFormData>;
}

const travelModeIcons = {
  Air: Plane,
  Ground: Car,
  Sea: Ship,
};

const TravelDetailsStep = ({ form }: TravelDetailsStepProps) => {
  const { formState: { errors }, setValue, watch, register } = form;
  const travelDate = watch("travelDate");
  const destinationCountry = watch("destinationCountry");
  const travelPurpose = watch("travelPurpose");
  const travelMode = watch("travelMode");
  const isDirectFlight = watch("isDirectFlight");
  const travelType = watch("travelType");
  const species = watch("species");

  const daysUntilTravel = travelDate ? differenceInDays(travelDate, new Date()) : null;
  const countryInfo = destinationCountry ? getCountryInfo(destinationCountry) : null;
  const showTimelineWarning = daysUntilTravel !== null && countryInfo && daysUntilTravel < countryInfo.minDays + 14 && daysUntilTravel >= countryInfo.minDays;
  const showUrgentWarning = daysUntilTravel !== null && countryInfo && daysUntilTravel < countryInfo.minDays;

  // Calculate timeline when both country and date are selected
  const timeline = destinationCountry && travelDate
    ? calculateTimeline(destinationCountry, travelDate, species || "Dog")
    : null;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground">Travel Details</h2>
        <p className="text-muted-foreground mt-1">Where and when is your pet traveling?</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Form Fields */}
        <div className="space-y-6">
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
                {DESTINATION_COUNTRIES.map((country) => {
                  const info = getCountryInfo(country);
                  return (
                    <SelectItem key={country} value={country}>
                      <div className="flex items-center justify-between w-full gap-4">
                        <span>{country}</span>
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded-full",
                          info.tier === "complex" && "bg-destructive/10 text-destructive",
                          info.tier === "moderate" && "bg-yellow-500/10 text-yellow-600",
                          info.tier === "simple" && "bg-accent/10 text-accent"
                        )}>
                          {info.tier}
                        </span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {errors.destinationCountry && (
              <p className="text-sm text-destructive">{errors.destinationCountry.message}</p>
            )}
            {countryInfo && (
              <p className={cn(
                "text-xs",
                countryInfo.tier === "complex" && "text-destructive",
                countryInfo.tier === "moderate" && "text-yellow-600",
                countryInfo.tier === "simple" && "text-accent"
              )}>
                <MapPin className="w-3 h-3 inline mr-1" />
                {countryInfo.description} • Min {countryInfo.minDays} days
              </p>
            )}
          </div>

          {/* Destination Address */}
          <div className="space-y-2">
            <Label htmlFor="destinationAddress">Destination Address *</Label>
            <Textarea
              id="destinationAddress"
              placeholder="Full address where pet will be arriving"
              rows={2}
              {...register("destinationAddress")}
              className={errors.destinationAddress ? "border-destructive" : ""}
            />
            {errors.destinationAddress && (
              <p className="text-sm text-destructive">{errors.destinationAddress.message}</p>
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
            {daysUntilTravel !== null && daysUntilTravel >= 0 && (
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
                <strong>Insufficient time:</strong> {destinationCountry} requires at least {countryInfo?.minDays} days preparation. Please select a later travel date.
              </AlertDescription>
            </Alert>
          )}

          {showTimelineWarning && (
            <Alert className="border-yellow-500/50 bg-yellow-500/10">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-foreground">
                <strong>Tight timeline:</strong> We recommend at least {(countryInfo?.minDays || 30) + 14} days for {destinationCountry}. We'll prioritize your application.
              </AlertDescription>
            </Alert>
          )}

          {/* Travel Mode */}
          <div className="space-y-2">
            <Label>Mode of Travel *</Label>
            <Select
              value={travelMode}
              onValueChange={(value) => setValue("travelMode", value as typeof TRAVEL_MODES[number])}
            >
              <SelectTrigger className={cn(errors.travelMode && "border-destructive")}>
                <SelectValue placeholder="Select travel mode" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {TRAVEL_MODES.map((mode) => {
                  const Icon = travelModeIcons[mode];
                  return (
                    <SelectItem key={mode} value={mode}>
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{mode}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {errors.travelMode && (
              <p className="text-sm text-destructive">{errors.travelMode.message}</p>
            )}
          </div>

          {/* Air Travel Details (only show for Air travel) */}
          {travelMode === "Air" && (
            <div className="space-y-4 p-4 rounded-lg border bg-muted/30">
              <h3 className="font-medium flex items-center gap-2">
                <Plane className="w-4 h-4" />
                Flight Details
              </h3>
              
              {/* Airport Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="departureAirport" className="flex items-center gap-1">
                    <PlaneTakeoff className="w-3 h-3" />
                    Departure Airport
                  </Label>
                  <Input
                    id="departureAirport"
                    placeholder="e.g., JFK, LAX"
                    {...register("departureAirport")}
                    className="uppercase"
                    maxLength={50}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="arrivalAirport" className="flex items-center gap-1">
                    <PlaneLanding className="w-3 h-3" />
                    Arrival Airport
                  </Label>
                  <Input
                    id="arrivalAirport"
                    placeholder="e.g., SYD, GRU"
                    {...register("arrivalAirport")}
                    className="uppercase"
                    maxLength={50}
                  />
                </div>
              </div>

              {/* Airline */}
              <div className="space-y-2">
                <Label htmlFor="airline">Airline (if known)</Label>
                <Input
                  id="airline"
                  placeholder="e.g., United Airlines, Qantas"
                  {...register("airline")}
                  maxLength={100}
                />
              </div>

              {/* Travel Type (Cabin/Cargo) */}
              <div className="space-y-2">
                <Label>How will your pet travel?</Label>
                <Select
                  value={travelType || ""}
                  onValueChange={(value) => setValue("travelType", value as typeof TRAVEL_TYPES[number])}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select travel type" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    {TRAVEL_TYPES.map((type) => {
                      const info = travelTypeInfo[type];
                      const Icon = info.icon;
                      return (
                        <SelectItem key={type} value={type}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            <div>
                              <span className="font-medium">{info.label}</span>
                              <span className="text-xs text-muted-foreground ml-2">
                                - {info.description}
                              </span>
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Direct Flight Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="space-y-0.5">
                  <Label htmlFor="isDirectFlight">Direct Flight</Label>
                  <p className="text-xs text-muted-foreground">
                    {isDirectFlight 
                      ? "Flying directly to destination" 
                      : "Has layovers or connecting flights (may require additional documentation)"}
                  </p>
                </div>
                <Switch
                  id="isDirectFlight"
                  checked={isDirectFlight}
                  onCheckedChange={(checked) => setValue("isDirectFlight", checked)}
                />
              </div>
            </div>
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

        {/* Timeline Preview */}
        <div className="lg:border-l lg:pl-8 border-border">
          {timeline ? (
            <TimelineCalculator timeline={timeline} compact />
          ) : (
            <div className="h-full flex items-center justify-center text-center p-8 rounded-xl border-2 border-dashed border-border">
              <div className="text-muted-foreground">
                <Globe className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p className="font-medium">Select country and travel date</p>
                <p className="text-sm">to see your preparation timeline</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TravelDetailsStep;
