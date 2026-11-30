import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin, AuthError } from "@/app/lib/auth";

export async function GET(request: NextRequest) {
  try {
    // 1. Verify admin credentials
    await requireAdmin(request);

    // 2. Fetch confirmed registrations
    const confirmedRegistrations = await prisma.yearEndRegistration.findMany({
      orderBy: { createdAt: "desc" },
    });

    // 3. Fetch pending registrations
    const pendingRegistrations =
      await prisma.pendingYearEndRegistration.findMany({
        orderBy: { createdAt: "desc" },
      });

    // 4. Compute aggregate metrics
    const totalRevenue = confirmedRegistrations.reduce(
      (sum, reg) => sum + Number(reg.totalAmount || 0),
      0,
    );

    const totalProcessingFees = confirmedRegistrations.reduce(
      (sum, reg) => sum + Number(reg.processingFee || 0),
      0,
    );

    const totalAttendees = confirmedRegistrations.reduce(
      (sum, reg) => sum + Number(reg.totalAttendees || 0),
      0,
    );

    let under5TicketsCount = 0;
    let child5to10TicketsCount = 0;
    let ages11PlusTicketsCount = 0;
    let familyOf4TicketsCount = 0;
    let familyOf5TicketsCount = 0;

    confirmedRegistrations.forEach((reg) => {
      const details = (reg.ticketDetails as any) || {};
      under5TicketsCount += Number(details.under5?.quantity || 0);
      child5to10TicketsCount += Number(details.child5to10?.quantity || 0);
      ages11PlusTicketsCount += Number(
        (details.ages11Plus?.quantity || 0) + (details.individual?.quantity || 0),
      );
      familyOf4TicketsCount += Number(
        (details.familyOf4?.quantity || 0) + (details.family?.quantity || 0),
      );
      familyOf5TicketsCount += Number(details.familyOf5?.quantity || 0);
    });

    const stats = {
      totalConfirmed: confirmedRegistrations.length,
      totalPending: pendingRegistrations.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalProcessingFees: Number(totalProcessingFees.toFixed(2)),
      totalAttendees,
      ticketBreakdown: {
        under5: under5TicketsCount,
        child5to10: child5to10TicketsCount,
        ages11Plus: ages11PlusTicketsCount,
        familyOf4: familyOf4TicketsCount,
        familyOf5: familyOf5TicketsCount,
      },
    };

    return NextResponse.json(
      {
        success: true,
        message: "Year-End Celebration registrations fetched successfully",
        data: {
          confirmed: confirmedRegistrations,
          pending: pendingRegistrations,
          stats,
        },
      },
      { status: 200 },
    );
  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 401 },
      );
    }

    console.error("Error fetching Year-End Celebration registrations:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch event registrations",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin(request);

    let ids: string[] = [];
    let type = "";

    const { searchParams } = new URL(request.url);
    const queryId = searchParams.get("id");
    const queryIds = searchParams.get("ids");
    type = searchParams.get("type") || "";

    if (queryIds) {
      ids = queryIds.split(",").map((s) => s.trim()).filter(Boolean);
    } else if (queryId) {
      ids = [queryId];
    } else {
      try {
        const body = await request.json();
        if (Array.isArray(body.ids)) {
          ids = body.ids.filter(Boolean);
        } else if (body.id) {
          ids = [body.id];
        }
        if (body.type) type = body.type;
      } catch {}
    }

    if (ids.length === 0) {
      return NextResponse.json(
        { success: false, message: "Registration ID is required" },
        { status: 400 },
      );
    }

    if (type === "pending") {
      await prisma.pendingYearEndRegistration.deleteMany({
        where: {
          OR: [{ id: { in: ids } }, { registrationId: { in: ids } }],
        },
      });
    } else if (type === "confirmed") {
      await prisma.yearEndRegistration.deleteMany({
        where: {
          OR: [{ id: { in: ids } }, { registrationId: { in: ids } }],
        },
      });
    } else {
      await Promise.all([
        prisma.pendingYearEndRegistration.deleteMany({
          where: {
            OR: [{ id: { in: ids } }, { registrationId: { in: ids } }],
          },
        }),
        prisma.yearEndRegistration.deleteMany({
          where: {
            OR: [{ id: { in: ids } }, { registrationId: { in: ids } }],
          },
        }),
      ]);
    }

    return NextResponse.json(
      {
        success: true,
        message: `${ids.length} registration(s) deleted successfully`,
      },
      { status: 200 },
    );
  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 401 },
      );
    }

    console.error("Error deleting registration:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete registration" },
      { status: 500 },
    );
  }
}
