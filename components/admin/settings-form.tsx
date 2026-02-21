"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Doc } from "@/convex/_generated/dataModel";

interface SettingsFormProps {
  settings: Doc<"settings">[];
  onSave: (key: string, value: string) => Promise<void>;
  isLoading?: boolean;
}

function getSettingValue(settings: Doc<"settings">[], key: string): string {
  return settings.find((s) => s.key === key)?.value ?? "";
}

export function SettingsForm({ settings, onSave, isLoading = false }: SettingsFormProps) {
  const [deliveryFee, setDeliveryFee] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [defaultRentalHours, setDefaultRentalHours] = useState("");
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    setDeliveryFee(getSettingValue(settings, "deliveryFee"));
    setBusinessName(getSettingValue(settings, "businessName"));
    setBusinessAddress(getSettingValue(settings, "businessAddress"));
    setBusinessPhone(getSettingValue(settings, "businessPhone"));
    setBusinessEmail(getSettingValue(settings, "businessEmail"));
    setDefaultRentalHours(getSettingValue(settings, "defaultRentalHours"));
  }, [settings]);

  const handleSave = async (key: string, value: string) => {
    setSavingKey(key);
    try {
      await onSave(key, value);
    } finally {
      setSavingKey(null);
    }
  };

  const fields = [
    {
      key: "businessName",
      label: "Business Name",
      value: businessName,
      setter: setBusinessName,
      type: "text",
      placeholder: "DJB Party Needs",
    },
    {
      key: "businessEmail",
      label: "Business Email",
      value: businessEmail,
      setter: setBusinessEmail,
      type: "email",
      placeholder: "info@djbpartyneeds.com",
    },
    {
      key: "businessPhone",
      label: "Business Phone",
      value: businessPhone,
      setter: setBusinessPhone,
      type: "tel",
      placeholder: "+63 XXX XXX XXXX",
    },
    {
      key: "businessAddress",
      label: "Business Address",
      value: businessAddress,
      setter: setBusinessAddress,
      type: "text",
      placeholder: "Enter business address",
    },
  ];

  const operationalFields = [
    {
      key: "deliveryFee",
      label: "Delivery Fee (₱)",
      value: deliveryFee,
      setter: setDeliveryFee,
      type: "number",
      placeholder: "500",
    },
    {
      key: "defaultRentalHours",
      label: "Default Rental Hours",
      value: defaultRentalHours,
      setter: setDefaultRentalHours,
      type: "number",
      placeholder: "24",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Business Information</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Shown in emails, footer, and receipts.
        </p>
        <div className="mt-4 space-y-4">
          {fields.map((field) => (
            <div key={field.key} className="flex items-end gap-3">
              <div className="flex-1 space-y-2">
                <Label htmlFor={field.key}>{field.label}</Label>
                <Input
                  id={field.key}
                  type={field.type}
                  value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  placeholder={field.placeholder}
                />
              </div>
              <Button
                size="sm"
                onClick={() => handleSave(field.key, field.value)}
                disabled={
                  isLoading ||
                  savingKey === field.key ||
                  field.value === getSettingValue(settings, field.key)
                }
              >
                {savingKey === field.key ? "Saving..." : "Save"}
              </Button>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Operational Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Configure delivery fees and rental defaults.
        </p>
        <div className="mt-4 space-y-4">
          {operationalFields.map((field) => (
            <div key={field.key} className="flex items-end gap-3">
              <div className="flex-1 space-y-2">
                <Label htmlFor={field.key}>{field.label}</Label>
                <Input
                  id={field.key}
                  type={field.type}
                  min="0"
                  value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  placeholder={field.placeholder}
                />
              </div>
              <Button
                size="sm"
                onClick={() => handleSave(field.key, field.value)}
                disabled={
                  isLoading ||
                  savingKey === field.key ||
                  field.value === getSettingValue(settings, field.key)
                }
              >
                {savingKey === field.key ? "Saving..." : "Save"}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
