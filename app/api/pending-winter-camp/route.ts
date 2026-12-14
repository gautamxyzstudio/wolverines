import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin, AuthError } from "@/app/lib/auth";
import { campRegistrationSchema } from "@/app/validations/camp-validation";
import {
  calculateWinterProgramFee,
  WINTER_PROGRAM_CONFIG,
} from "@/app/lib/winter-program-fee";
import { stripe } from "@/app/lib/stripe";
import { generateRegistrationId } from "@/app/lib/registration-id";
import { saveEmail } from "@/app/lib/save-email";

// find all

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

    const pendingRequests = await prisma.pendingWinterCampRegistration.findMany(
      {
        orderBy: {
          createdAt: "desc",
        },
      },
    );

    if (!pendingRequests) {
      return NextResponse.json(
        { error: "Pending registration not found" },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json(
      {
        message: "Pending registrations fetched successfully",
        data: pendingRequests,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    console.error("Error fetching pending registrations", error);

    return NextResponse.json(
      {
        message: "Failed to fetch pending registrations",
      },
      { status: 500 },
    );
  }
}

// create
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validate request
    const result = campRegistrationSchema.safeParse(data);

    if (!result.success) {
      return NextResponse.json(
        {
          message: "validation failed",
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const {
      parentGuardianName,
      relationToChild,
      email,
      countryCode,
      contactNumber,
      secondaryCountryCode,
      secondaryContactNumber,
      address,
      city,
      postalCode,
      country,
      message,
      children,
    } = result.data;

    // Check admin enable/disable toggle & processing fee override
    const pricing = await prisma.winterCampPricing.findFirst({
      orderBy: {
        createdAt: "desc",
      },
    });

    if (pricing && !pricing.isEnabled) {
      return NextResponse.json(
        {
          message: "Winter Development Program registration is currently disabled",
        },
        { status: 403 },
      );
    }

    const processingFeePercent = pricing
      ? Number(pricing.processingFeePercent)
      : WINTER_PROGRAM_CONFIG.defaultProcessingFeePercent;

    // Save email if it does not already exist
    const normalizedEmail = email.trim().toLowerCase();

    await saveEmail(normalizedEmail);

    // Calculate Wolverines Winter Development Program 2026-2027 fees
    let feeSummary;
    try {
      feeSummary = calculateWinterProgramFee(children, {
        processingFeePercent,
        strict: true,
      });
    } catch (calcError: any) {
      return NextResponse.json(
        { message: calcError?.message || "Invalid child date of birth" },
        { status: 400 },
      );
    }

    const { subtotal, siblingDiscount, processingFee, totalAmount, childrenWithFees } =
      feeSummary;

    const enrichedChildren = childrenWithFees.map((c) => ({
      childName: c.childName.trim(),
      dateOfBirth: c.dateOfBirth,
      gender: c.gender,
      age: c.age,
      tierLabel: c.tierLabel,
      baseFee: c.baseFee,
      discountPercent: c.discountPercent,
      discountLabel: c.discountLabel,
      discountAmount: c.discountAmount,
      fee: c.finalFee,
    }));

    // create pending request
    const pendingRegistration =
      await prisma.pendingWinterCampRegistration.create({
        data: {
          registrationId: generateRegistrationId(),
          parentGuardianName,
          relationToChild,
          email: normalizedEmail,
          countryCode,
          contactNumber,
          secondaryCountryCode: secondaryCountryCode || null,
          secondaryContactNumber: secondaryContactNumber || null,
          address: address || null,
          city: city || null,
          postalCode: postalCode || null,
          country: country || null,
          message: message || null,
          children: enrichedChildren as any,
          subtotal,
          siblingDiscount,
          processingFee,
          totalAmount,
          paymentStatus: "PENDING",
        },
      });

    const origin =
      process.env.LIVE_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      request.nextUrl.origin;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",

      customer_email: normalizedEmail,

      line_items: [
        {
          price_data: {
            currency: "cad",
            product_data: {
              name: WINTER_PROGRAM_CONFIG.programName,
              description: `${enrichedChildren.length} player(s) • Subtotal $${subtotal.toFixed(2)} CAD${siblingDiscount > 0 ? ` • Sibling Discount -$${siblingDiscount.toFixed(2)} CAD` : ""} • Processing Fee (${processingFeePercent}%) $${processingFee.toFixed(2)} CAD`,
            },
            unit_amount: Math.round(totalAmount * 100),
          },
          quantity: 1,
        },
      ],

      success_url: `${origin}/winter-program/success?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${origin}/winter-program/cancel`,

      metadata: {
        pendingRegistrationId: pendingRegistration.id,
        campType: "WINTER",
      },
    });

    await prisma.pendingWinterCampRegistration.update({
      where: {
        id: pendingRegistration.id,
      },
      data: {
        stripeCheckoutSessionId: session.id,
      },
    });

    return NextResponse.json(
      {
        message: "Pending winter camp registration created successfully",
        data: {
          registrationId: pendingRegistration.registrationId,
          subtotal,
          siblingDiscount,
          processingFee,
          totalAmount,
          paymentStatus: "PENDING",
          paymentUrl: session.url,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating pending registration:", error);

    return NextResponse.json(
      { message: "Failed to create pending registration" },
      { status: 500 },
    );
  }
}
