import type { CourseId } from "@/config/academy";

export type PaymentGateway = "razorpay" | "stripe";

export interface EnrollmentPayload {
  fullName: string;
  email: string;
  phone: string;
  courseId: CourseId;
  gateway: PaymentGateway;
  mode?: "enroll" | "waitlist";
  goalNote?: string;
}

export interface EnrollmentResponse {
  ok: boolean;
  mode: "waitlist" | "razorpay" | "stripe" | "reserved";
  referenceId: string;
  courseId: CourseId;
  gateway: PaymentGateway;
  message: string;
  checkoutUrl?: string;
  razorpayOrderId?: string;
}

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
    throw new Error(errorData?.error || "Unable to submit your request.");
  }

  return response.json();
}
