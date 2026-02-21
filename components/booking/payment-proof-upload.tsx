"use client";

import { useState, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ACCEPTED_IMAGE_TYPES, MAX_FILE_SIZE_MB, MAX_FILE_SIZE_BYTES } from "@/lib/payment";
import { toast } from "sonner";
import { Upload, Image, Loader2, CheckCircle2, XCircle, Clock } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface PaymentProofUploadProps {
  bookingId: string;
}

export function PaymentProofUpload({ bookingId }: PaymentProofUploadProps) {
  const { sessionToken } = useAuth();
  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);
  const uploadProof = useMutation(api.payments.uploadPaymentProof);
  const payment = useQuery(api.payments.getPaymentWithProof, {
    bookingId: bookingId as Id<"bookings">,
  });

  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, or WebP image");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error(`File size must be less than ${MAX_FILE_SIZE_MB}MB`);
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file || !sessionToken) return;

    setIsUploading(true);
    try {
      // Get upload URL from Convex
      const uploadUrl = await generateUploadUrl({ sessionToken });

      // Upload the file
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!result.ok) {
        throw new Error("Failed to upload file");
      }

      const { storageId } = await result.json();

      // Save proof reference in payment record
      await uploadProof({
        sessionToken,
        bookingId: bookingId as Id<"bookings">,
        proofStorageId: storageId,
      });

      toast.success("Payment proof uploaded successfully! Awaiting admin verification.");
      setPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to upload proof";
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  };

  // Determine current state
  const hasProof = !!payment?.proofStorageId;
  const status = payment?.status;
  const isRejected = status === "rejected";
  const isVerified = status === "verified";
  const isPending = status === "pending" && hasProof;

  return (
    <Card className="elevated rounded-2xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Payment Proof</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status indicator */}
        {isVerified && (
          <div className="flex items-center gap-2 rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">Payment Verified</p>
              <p className="text-xs opacity-80">
                Verified on{" "}
                {payment?.verifiedAt
                  ? new Date(payment.verifiedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : ""}
              </p>
            </div>
          </div>
        )}

        {isPending && (
          <div className="flex items-center gap-2 rounded-md bg-yellow-50 border border-yellow-200 px-4 py-3 text-sm text-yellow-700">
            <Clock className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">Awaiting Verification</p>
              <p className="text-xs opacity-80">
                Your payment proof has been submitted. The admin will verify it shortly.
              </p>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="flex items-center gap-2 rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            <XCircle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">Payment Proof Rejected</p>
              {payment?.rejectionReason && (
                <p className="text-xs opacity-80">
                  Reason: {payment.rejectionReason}
                </p>
              )}
              <p className="mt-1 text-xs opacity-80">
                Please upload a new screenshot.
              </p>
            </div>
          </div>
        )}

        {/* Existing proof image */}
        {hasProof && payment?.proofUrl && !preview && (
          <div className="overflow-hidden rounded-xl border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={payment.proofUrl}
              alt="Payment proof"
              className="max-h-80 w-full object-contain"
            />
          </div>
        )}

        {/* Upload area (show if no proof yet, or if rejected) */}
        {(!hasProof || isRejected) && (
          <div className="space-y-3">
            {preview ? (
              <div className="overflow-hidden rounded-xl border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Payment proof preview"
                  className="max-h-80 w-full object-contain"
                />
              </div>
            ) : (
              <label
                htmlFor={`proof-upload-${bookingId}`}
                className="flex cursor-pointer flex-col items-center justify-center gap-2 elevated rounded-2xl border-dashed border-2 border-border p-8 transition-colors hover:border-primary/30"
              >
                <div className="rounded-full bg-primary/10 p-3">
                  <Image className="h-6 w-6 text-primary" />
                </div>
                <p className="text-sm font-medium">
                  Click to upload payment screenshot
                </p>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, or WebP (max {MAX_FILE_SIZE_MB}MB)
                </p>
              </label>
            )}

            <input
              ref={fileInputRef}
              id={`proof-upload-${bookingId}`}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              className="hidden"
              onChange={handleFileSelect}
            />

            <div className="flex gap-2">
              {preview && (
                <>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setPreview(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    disabled={isUploading}
                  >
                    Change
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleUpload}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Proof
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
