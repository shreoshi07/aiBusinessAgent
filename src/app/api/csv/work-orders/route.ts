import { csvDataService } from "@/lib/csv/service";
import { NextResponse } from "next/server";

/**
 * GET /api/csv/work-orders
 * Fetches and parses local Work Order Tracker CSV dataset.
 */
export async function GET() {
  try {
    const data = await csvDataService.getWorkOrderTrackerData();
    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load Work Order Tracker CSV";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
