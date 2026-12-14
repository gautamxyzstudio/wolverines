import { prisma } from "@/app/lib/prisma";
import { AuthError, requireAdmin } from "@/app/lib/auth";
import { NextRequest, NextResponse } from "next/server";

interface BulkEventInput {
  date: string;
  location: string;
  startTime: string;
  endTime: string;
}

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function normalizeTime(t: string): string {
  return t.length === 5 ? `${t}:00` : t;
}

function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function toTimeKey(d: Date): string {
  return d.toISOString().slice(11, 19);
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);

    const body = await request.json();
    const rawEvents: BulkEventInput[] = Array.isArray(body?.events) ? body.events : [];
    const skipDuplicates = body?.skipDuplicates !== false;

    if (rawEvents.length === 0) {
      return NextResponse.json(
        { success: false, message: "At least one event is required" },
        { status: 400 },
      );
    }

    if (rawEvents.length > 200) {
      return NextResponse.json(
        { success: false, message: "Maximum 200 events can be created at once" },
        { status: 400 },
      );
    }

    const validated: Array<{
      date: Date;
      dateStr: string;
      location: string;
      startTime: Date;
      endTime: Date;
      startStr: string;
      endStr: string;
    }> = [];

    for (let i = 0; i < rawEvents.length; i++) {
      const item = rawEvents[i];
      if (!item?.date || !item?.location?.trim() || !item?.startTime || !item?.endTime) {
        return NextResponse.json(
          {
            success: false,
            message: `Row ${i + 1}: date, location, startTime and endTime are required`,
          },
          { status: 400 },
        );
      }

      if (!DATE_REGEX.test(item.date)) {
        return NextResponse.json(
          { success: false, message: `Row ${i + 1}: date must be YYYY-MM-DD` },
          { status: 400 },
        );
      }

      const parsedDate = new Date(`${item.date}T00:00:00.000Z`);
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { success: false, message: `Row ${i + 1}: Invalid date` },
          { status: 400 },
        );
      }

      if (!TIME_REGEX.test(item.startTime) || !TIME_REGEX.test(item.endTime)) {
        return NextResponse.json(
          {
            success: false,
            message: `Row ${i + 1}: startTime and endTime must be HH:mm or HH:mm:ss`,
          },
          { status: 400 },
        );
      }

      const normStart = normalizeTime(item.startTime);
      const normEnd = normalizeTime(item.endTime);

      if (normStart >= normEnd) {
        return NextResponse.json(
          {
            success: false,
            message: `Row ${i + 1}: endTime must be later than startTime`,
          },
          { status: 400 },
        );
      }

      validated.push({
        date: parsedDate,
        dateStr: item.date,
        location: item.location.trim(),
        startTime: new Date(`1970-01-01T${normStart}Z`),
        endTime: new Date(`1970-01-01T${normEnd}Z`),
        startStr: normStart,
        endStr: normEnd,
      });
    }

    let existingKeys = new Set<string>();
    if (skipDuplicates) {
      const existingEvents = await prisma.event.findMany({
        select: { date: true, startTime: true, endTime: true, location: true },
      });
      existingKeys = new Set(
        existingEvents.map(
          (ev) =>
            `${toDateKey(ev.date)}|${toTimeKey(ev.startTime)}|${toTimeKey(ev.endTime)}|${ev.location.trim()}`,
        ),
      );
    }

    const toCreate = validated.filter((ev) => {
      const key = `${ev.dateStr}|${ev.startStr}|${ev.endStr}|${ev.location}`;
      if (skipDuplicates && existingKeys.has(key)) {
        return false;
      }
      existingKeys.add(key);
      return true;
    });

    if (toCreate.length === 0) {
      return NextResponse.json(
        {
          success: true,
          message: "All selected schedule dates already exist in the calendar.",
          data: { createdCount: 0, skippedCount: validated.length },
        },
        { status: 200 },
      );
    }

    const result = await prisma.event.createMany({
      data: toCreate.map((ev) => ({
        date: ev.date,
        location: ev.location,
        startTime: ev.startTime,
        endTime: ev.endTime,
      })),
    });

    return NextResponse.json(
      {
        success: true,
        message: `${result.count} training session(s) added to the calendar successfully.`,
        data: {
          createdCount: result.count,
          skippedCount: validated.length - toCreate.length,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status },
      );
    }

    console.error("Error creating bulk events:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create schedule events" },
      { status: 500 },
    );
  }
}
