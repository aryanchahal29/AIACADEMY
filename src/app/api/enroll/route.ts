import { NextRequest, NextResponse } from "next/server";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";

interface EnrollBody {
  fullName?: string;
  email?: string;
  phone?: string;
  courseId?: CourseId;
  gateway?: "razorpay" | "stripe";
  goalNote?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as EnrollBody;
    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const courseId = body.courseId;
    const gateway = body.gateway ?? "razorpay";

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (phone.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        { error: "Please enter a valid phone or WhatsApp number." },
        { status: 400 }
      );
    }

    const course = ACADEMY_CONFIG.courses.items.find((c) => c.id === courseId);
    if (!course) {
      return NextResponse.json(
        { error: "Please select a valid course." },
        { status: 400 }
      );
    }

    /**
     * ========================================================================
     * PAYMENT GATEWAY INTEGRATION HOOKS (RAZORPAY / STRIPE)
     * ========================================================================
     * Razorpay (Server):
     *   If process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET exist:
     *   create an order for `course.priceInr * 100` (paise) via Razorpay Orders API
     *   and return `{ mode: "razorpay", razorpayOrderId: order.id, ... }`.
     *
     * Stripe (Server):
     *   If process.env.STRIPE_SECRET_KEY exists:
     *   create a Stripe Checkout Session for `course.priceUsd * 100` (cents)
     *   and return `{ mode: "stripe", checkoutUrl: session.url, ... }`.
     * ========================================================================
     */

    const referenceId = `YV-${course.number}-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;

    return NextResponse.json({
      ok: true,
      mode: "placeholder",
      referenceId,
      courseId: course.id,
      gateway,
      message:
        gateway === "razorpay"
          ? "Seat reservation recorded (Razorpay sandbox placeholder). Wire RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env.local to launch live checkout."
          : "Seat reservation recorded (Stripe sandbox placeholder). Wire STRIPE_SECRET_KEY in .env.local to redirect to live Stripe Checkout.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
