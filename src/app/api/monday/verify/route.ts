import { MondayService } from "@/lib/monday/service";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/monday/verify
 * Verifies connection using environment variables.
 */
export async function GET() {
  try {
    const mondayService = new MondayService();
    const status = await mondayService.verifyConnection();

    if (status.connected) {
      return NextResponse.json({
        success: true,
        message: "Successfully connected to monday.com API",
        data: status,
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to connect to monday.com API",
        data: status,
      },
      { status: 401 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/monday/verify
 * Allows testing a custom API token dynamically from the UI.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { apiToken } = body;

    const mondayService = new MondayService(
      apiToken ? { apiToken } : undefined
    );
    const status = await mondayService.verifyConnection();

    if (status.connected) {
      return NextResponse.json({
        success: true,
        message: "Successfully connected to monday.com API",
        data: status,
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: status.error || "Failed to connect to monday.com API",
        data: status,
      },
      { status: 401 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
