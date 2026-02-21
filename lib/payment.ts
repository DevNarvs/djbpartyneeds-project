// Payment method types and configuration for QRPH/InstaPay/Pay Later

export type PaymentMethodType = "qrph" | "instapay" | "pay_later";

export interface PaymentMethodConfig {
  label: string;
  description: string;
  instructions: string;
  requiresProof: boolean;
}

export const paymentMethods: Record<PaymentMethodType, PaymentMethodConfig> = {
  qrph: {
    label: "QRPH",
    description: "Scan QR code to pay via any QRPH-enabled bank or e-wallet",
    instructions:
      "1. Open your banking app or e-wallet (GCash, Maya, BPI, BDO, etc.)\n2. Scan the QR code displayed below\n3. Enter the exact total amount\n4. Complete the payment\n5. Take a screenshot of the confirmation\n6. Upload the screenshot as proof of payment",
    requiresProof: true,
  },
  instapay: {
    label: "InstaPay",
    description: "Transfer via InstaPay to our bank account",
    instructions:
      "1. Open your banking app\n2. Select InstaPay / Send Money\n3. Enter the account details shown below\n4. Enter the exact total amount\n5. Complete the transfer\n6. Take a screenshot of the confirmation\n7. Upload the screenshot as proof of payment",
    requiresProof: true,
  },
  pay_later: {
    label: "Pay Later (Cash on Delivery)",
    description: "Pay cash when equipment is delivered to your location",
    instructions:
      "No upfront payment needed. Please prepare the exact amount for cash payment upon delivery. Our delivery team will collect the payment at 8:00 AM on your delivery date.",
    requiresProof: false,
  },
};

export const paymentMethodLabels: Record<PaymentMethodType, string> = {
  qrph: "QRPH",
  instapay: "InstaPay",
  pay_later: "Pay Later (Cash on Delivery)",
};

/** Payment status labels for display */
export const paymentStatusLabels: Record<string, string> = {
  pending: "Pending",
  pending_proof: "Awaiting Proof Upload",
  pending_verification: "Awaiting Verification",
  verified: "Verified",
  completed: "Completed",
  failed: "Failed",
  refunded: "Refunded",
};

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_SIZE_MB = 5;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
