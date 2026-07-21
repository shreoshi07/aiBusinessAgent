import { csvDataService } from "@/lib/csv/service";
import { NextResponse } from "next/server";

/**
 * GET /api/csv/deals
 * Fetches and parses local Deal Tracker CSV dataset.
 */
export async function GET() {
  try {
    const data = await csvDataService.getDealTrackerData();
    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load Deal Tracker CSV";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
