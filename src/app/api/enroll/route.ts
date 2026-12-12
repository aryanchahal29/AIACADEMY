import { NextRequest, NextResponse } from "next/server";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";

interface EnrollBody {
  fullName?: string;
  email?: string;
  phone?: string;
  courseId?: CourseId;
  gateway?: "razorpay" | "stripe";
  mode?: "enroll" | "waitlist";
  goalNote?: string;
}

const VALID_GATEWAYS = ["razorpay", "stripe"] as const;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as EnrollBody;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const courseId = body.courseId;
    const gatewayInput =
      body.gateway === undefined
        ? ACADEMY_CONFIG.payment.defaultGateway
        : body.gateway;

    if (
      typeof gatewayInput !== "string" ||
      !VALID_GATEWAYS.includes(gatewayInput as (typeof VALID_GATEWAYS)[number])
    ) {
      return NextResponse.json(
        { error: "Please select a valid payment gateway." },
        { status: 400 }
      );
    }

    const gateway = gatewayInput as (typeof VALID_GATEWAYS)[number];
    const mode = ACADEMY_CONFIG.cohort.isOpen ? "enroll" : "waitlist";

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
        { error: "Please select a course." },
        { status: 400 }
      );
    }

    const referenceId = `YV-${course.number}-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;

    if (mode === "waitlist") {
      return NextResponse.json({
        ok: true,
        mode: "waitlist",
        referenceId,
        courseId: course.id,
        gateway,
        message:
          "You're on the waitlist. I'll send next cohort dates and early registration details to your email.",
      });
    }

    /**
     * Razorpay / Stripe Live Hook Point:
     * - Check process.env.RAZORPAY_KEY_ID & process.env.RAZORPAY_KEY_SECRET
     *   to create an order (`course.priceInr * 100`) and return `{ mode: "razorpay", razorpayOrderId }`.
     * - Or check process.env.STRIPE_SECRET_KEY to create a Checkout Session
     *   (`course.priceUsd * 100`) and return `{ mode: "stripe", checkoutUrl }`.
     */
    return NextResponse.json({
      ok: true,
      mode: "reserved",
      referenceId,
      courseId: course.id,
      gateway,
      message:
        "Your registration details are saved. Complete payment confirmation via the payment link or reply to your confirmation email.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
