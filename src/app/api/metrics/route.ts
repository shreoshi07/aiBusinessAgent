import { csvDataService } from "@/lib/csv/service";
import { calculateStructuredBusinessMetrics } from "@/lib/metrics/calculator";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const dealsDataset = await csvDataService.getDealTrackerData();
    const workOrdersDataset = await csvDataService.getWorkOrderTrackerData();

    const metrics = calculateStructuredBusinessMetrics(
      dealsDataset.rows,
      workOrdersDataset.rows
    );

    return NextResponse.json({
      success: true,
      data: metrics,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to calculate business metrics";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
