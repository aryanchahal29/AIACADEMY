import type { CourseId } from "@/config/academy";

export type PaymentGateway = "razorpay" | "stripe";

export interface EnrollmentPayload {
  fullName: string;
  email: string;
  phone: string;
  courseId: CourseId;
  gateway: PaymentGateway;
  goalNote?: string;
}

export interface EnrollmentResponse {
  ok: boolean;
  mode: "placeholder" | "razorpay" | "stripe";
  referenceId: string;
  courseId: CourseId;
  gateway: PaymentGateway;
  message: string;
  /** Ready-to-wire checkout session URL (Stripe) or order ID (Razorpay) */
  checkoutUrl?: string;
  razorpayOrderId?: string;
}

/**
 * Client-side checkout launcher.
 * Currently calls `/api/enroll` which returns a verified placeholder reference
 * unless you configure Razorpay or Stripe keys in `.env.local`.
 *
 * To wire real payments:
 * 1. Add RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET or STRIPE_SECRET_KEY in `.env.local`
 * 2. Implement the gateway order/session creation inside `src/app/api/enroll/route.ts`
 * 3. Redirect to `res.checkoutUrl` (Stripe) or open `window.Razorpay(...)` (Razorpay)
 */
export async function submitEnrollment(
  payload: EnrollmentPayload
): Promise<EnrollmentResponse> {
  const response = await fetch("/api/enroll", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error || "Unable to initialize enrollment.");
  }

  return response.json();
}
