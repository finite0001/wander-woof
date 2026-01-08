import { UseFormReturn } from "react-hook-form";
import { IntakeFormData } from "@/types/intake";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface OwnerInfoStepProps {
  form: UseFormReturn<IntakeFormData>;
}

const OwnerInfoStep = ({ form }: OwnerInfoStepProps) => {
  const { register, formState: { errors } } = form;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground">Owner Information</h2>
        <p className="text-muted-foreground mt-1">Your contact details for the certificate</p>
      </div>

      <div className="space-y-6 max-w-xl mx-auto">
        {/* Owner Name */}
        <div className="space-y-2">
          <Label htmlFor="ownerName">Full Name *</Label>
          <Input
            id="ownerName"
            placeholder="e.g., John Smith"
            {...register("ownerName")}
            className={errors.ownerName ? "border-destructive" : ""}
          />
          {errors.ownerName && (
            <p className="text-sm text-destructive">{errors.ownerName.message}</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            placeholder="e.g., john@example.com"
            {...register("email")}
            className={errors.email ? "border-destructive" : ""}
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            We'll send your certificates to this email
          </p>
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="e.g., (555) 123-4567"
            {...register("phone")}
            className={errors.phone ? "border-destructive" : ""}
          />
          {errors.phone && (
            <p className="text-sm text-destructive">{errors.phone.message}</p>
          )}
        </div>

        {/* Origin Address */}
        <div className="space-y-2">
          <Label htmlFor="originAddress">Origin Address (Departure Location) *</Label>
          <Textarea
            id="originAddress"
            placeholder="Street address, city, state, ZIP code where pet is departing from"
            rows={3}
            {...register("originAddress")}
            className={errors.originAddress ? "border-destructive" : ""}
          />
          {errors.originAddress && (
            <p className="text-sm text-destructive">{errors.originAddress.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            This will appear on your export health certificate as the origin address
          </p>
        </div>
      </div>
    </div>
  );
};

export default OwnerInfoStep;
