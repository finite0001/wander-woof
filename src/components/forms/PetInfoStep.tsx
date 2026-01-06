import { UseFormReturn } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon, Dog, Cat } from "lucide-react";
import { IntakeFormData } from "@/types/intake";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";

interface PetInfoStepProps {
  form: UseFormReturn<IntakeFormData>;
}

const PetInfoStep = ({ form }: PetInfoStepProps) => {
  const { register, formState: { errors }, setValue, watch } = form;
  const dateOfBirth = watch("dateOfBirth");
  const microchipDate = watch("microchipDate");
  const species = watch("species");
  const sex = watch("sex");
  const isNeutered = watch("isNeutered");

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground">Pet Information</h2>
        <p className="text-muted-foreground mt-1">Tell us about your furry travel companion</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Pet Name */}
        <div className="space-y-2">
          <Label htmlFor="petName">Pet Name *</Label>
          <Input
            id="petName"
            placeholder="e.g., Buddy"
            {...register("petName")}
            className={errors.petName ? "border-destructive" : ""}
          />
          {errors.petName && (
            <p className="text-sm text-destructive">{errors.petName.message}</p>
          )}
        </div>

        {/* Species */}
        <div className="space-y-2">
          <Label>Species *</Label>
          <RadioGroup
            value={species}
            onValueChange={(value) => setValue("species", value as "Dog" | "Cat" | "Ferret")}
            className="flex gap-4"
          >
            {[
              { value: "Dog", icon: Dog },
              { value: "Cat", icon: Cat },
              { value: "Ferret", icon: null },
            ].map(({ value, icon: Icon }) => (
              <div key={value} className="flex items-center space-x-2">
                <RadioGroupItem value={value} id={`species-${value}`} />
                <Label
                  htmlFor={`species-${value}`}
                  className="flex items-center gap-1 cursor-pointer"
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {value}
                </Label>
              </div>
            ))}
          </RadioGroup>
          {errors.species && (
            <p className="text-sm text-destructive">{errors.species.message}</p>
          )}
        </div>

        {/* Breed */}
        <div className="space-y-2">
          <Label htmlFor="breed">Breed *</Label>
          <Input
            id="breed"
            placeholder="e.g., Golden Retriever"
            {...register("breed")}
            className={errors.breed ? "border-destructive" : ""}
          />
          {errors.breed && (
            <p className="text-sm text-destructive">{errors.breed.message}</p>
          )}
        </div>

        {/* Date of Birth */}
        <div className="space-y-2">
          <Label>Date of Birth *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !dateOfBirth && "text-muted-foreground",
                  errors.dateOfBirth && "border-destructive"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateOfBirth ? format(dateOfBirth, "PPP") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-popover" align="start">
              <Calendar
                mode="single"
                selected={dateOfBirth}
                onSelect={(date) => setValue("dateOfBirth", date as Date)}
                disabled={(date) => date > new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.dateOfBirth && (
            <p className="text-sm text-destructive">{errors.dateOfBirth.message}</p>
          )}
        </div>

        {/* Sex */}
        <div className="space-y-2">
          <Label>Sex *</Label>
          <RadioGroup
            value={sex}
            onValueChange={(value) => setValue("sex", value as "Male" | "Female")}
            className="flex gap-6"
          >
            {["Male", "Female"].map((value) => (
              <div key={value} className="flex items-center space-x-2">
                <RadioGroupItem value={value} id={`sex-${value}`} />
                <Label htmlFor={`sex-${value}`} className="cursor-pointer">
                  {value}
                </Label>
              </div>
            ))}
          </RadioGroup>
          {errors.sex && (
            <p className="text-sm text-destructive">{errors.sex.message}</p>
          )}
        </div>

        {/* Spayed/Neutered */}
        <div className="space-y-2">
          <Label>Spayed/Neutered *</Label>
          <div className="flex items-center space-x-2 pt-2">
            <Checkbox
              id="isNeutered"
              checked={isNeutered}
              onCheckedChange={(checked) => setValue("isNeutered", checked as boolean)}
            />
            <Label htmlFor="isNeutered" className="cursor-pointer font-normal">
              Yes, my pet is spayed/neutered
            </Label>
          </div>
        </div>

        {/* Microchip Number */}
        <div className="space-y-2">
          <Label htmlFor="microchipNumber">ISO Microchip Number *</Label>
          <Input
            id="microchipNumber"
            placeholder="15-digit microchip number"
            maxLength={15}
            {...register("microchipNumber")}
            className={errors.microchipNumber ? "border-destructive" : ""}
          />
          {errors.microchipNumber && (
            <p className="text-sm text-destructive">{errors.microchipNumber.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Must be a 15-digit ISO-compliant microchip
          </p>
        </div>

        {/* Microchip Date */}
        <div className="space-y-2">
          <Label>Microchip Implant Date *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !microchipDate && "text-muted-foreground",
                  errors.microchipDate && "border-destructive"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {microchipDate ? format(microchipDate, "PPP") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-popover" align="start">
              <Calendar
                mode="single"
                selected={microchipDate}
                onSelect={(date) => setValue("microchipDate", date as Date)}
                disabled={(date) => date > new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.microchipDate && (
            <p className="text-sm text-destructive">{errors.microchipDate.message}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PetInfoStep;
