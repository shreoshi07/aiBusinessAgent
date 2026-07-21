import { MondayService } from "@/lib/monday/service";
import { NextRequest, NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{
    boardId: string;
  }>;
}

/**
 * Helper handler for processing board requests
 */
async function handleBoardRequest(
  boardIdParam: string,
  apiToken?: string,
  customBoardIdOverride?: string,
  limit?: number,
  cursor?: string
) {
  const mondayService = new MondayService(
    apiToken ? { apiToken } : undefined
  );

  if (boardIdParam === "board1" || boardIdParam === "1") {
    const data = await mondayService.getBoard1Data(
      { limit, cursor },
      customBoardIdOverride
    );
    return NextResponse.json({ success: true, data });
  }

  if (boardIdParam === "board2" || boardIdParam === "2") {
    const data = await mondayService.getBoard2Data(
      { limit, cursor },
      customBoardIdOverride
    );
    return NextResponse.json({ success: true, data });
  }

  const targetBoardId = customBoardIdOverride || boardIdParam;

  const { board, items, cursor: nextCursor } = await mondayService.getBoardItems(
    targetBoardId,
    { limit, cursor }
  );

  return NextResponse.json({
    success: true,
    data: {
      boardId: board.id,
      boardName: board.name,
      description: board.description,
      items,
      cursor: nextCursor,
      totalCount: items.length,
      fetchedAt: new Date().toISOString(),
    },
  });
}

/**
 * GET /api/monday/boards/[boardId]
 */
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { boardId } = await params;
    const searchParams = request.nextUrl.searchParams;
    const limit = searchParams.get("limit")
      ? parseInt(searchParams.get("limit")!, 10)
      : undefined;
    const cursor = searchParams.get("cursor") || undefined;

    return await handleBoardRequest(boardId, undefined, undefined, limit, cursor);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch board data";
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
 * POST /api/monday/boards/[boardId]
 * Supports passing custom apiToken or boardId override in request body
 */
export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { boardId } = await params;
    const body = await request.json().catch(() => ({}));
    const { apiToken, customBoardId, limit, cursor } = body;

    return await handleBoardRequest(
      boardId,
      apiToken,
      customBoardId,
      limit,
      cursor
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch board data";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
