import {
  Board1Item,
  Board2Item,
  BoardDataResponse,
  FetchBoardItemsOptions,
  MondayBoard,
  MondayClientConfig,
  MondayConnectionStatus,
  MondayItem,
  MondayUser,
} from "@/types/monday";
import { MondayGraphQLClient } from "./client";
import { logMondayApiError, MondayApiError } from "./errors";
import {
  GET_BOARD_ITEMS_QUERY,
  GET_BOARD_QUERY,
  GET_ITEM_BY_ID_QUERY,
  ME_QUERY,
} from "./queries";

/**
 * Reusable Service Layer for monday.com integration.
 * Responsibilities: Live data fetching, board mapping, connection verification.
 * NO AI logic, NO data cleaning, NO metric calculations.
 */
export class MondayService {
  private client: MondayGraphQLClient;

  constructor(config?: MondayClientConfig) {
    this.client = new MondayGraphQLClient(config);
  }

  /**
   * Verify the API connection and token validity by querying current account user metadata.
   */
  public async verifyConnection(): Promise<MondayConnectionStatus> {
    const checkedAt = new Date().toISOString();

    try {
      const response = await this.client.query<{ me: MondayUser }>(ME_QUERY);

      if (response.data?.me) {
        return {
          connected: true,
          user: response.data.me,
          checkedAt,
        };
      }

      return {
        connected: false,
        checkedAt,
        error: "Failed to retrieve user connection details.",
      };
    } catch (err: unknown) {
      logMondayApiError(err, "MondayService.verifyConnection");
      const errorMsg =
        err instanceof Error ? err.message : "Unknown connection error";

      return {
        connected: false,
        checkedAt,
        error: errorMsg,
      };
    }
  }

  /**
   * Fetch board metadata and structure by Board ID.
   */
  public async getBoardById(boardId: string): Promise<MondayBoard> {
    if (!boardId) {
      throw new MondayApiError("Board ID must be provided");
    }

    const response = await this.client.query<{ boards: MondayBoard[] }>(
      GET_BOARD_QUERY,
      { boardId: [boardId] }
    );

    const board = response.data?.boards?.[0];
    if (!board) {
      throw new MondayApiError(`Board with ID ${boardId} not found`);
    }

    return board;
  }

  /**
   * Raw helper to map MondayItem column values into dynamic key-value lookups.
   */
  private mapRawItemColumns(item: MondayItem) {
    const columnsById: Record<string, string | null> = {};
    const columnsByTitle: Record<string, string | null> = {};

    if (item.column_values) {
      for (const cv of item.column_values) {
        if (cv.id) {
          columnsById[cv.id] = cv.text;
        }
        if (cv.title) {
          columnsByTitle[cv.title] = cv.text;
        }
      }
    }

    return { columnsById, columnsByTitle };
  }

  /**
   * Fetch live items dynamically from any monday.com board.
   */
  public async getBoardItems(
    boardId: string,
    options: FetchBoardItemsOptions = {}
  ): Promise<{ board: MondayBoard; items: MondayItem[]; cursor: string | null }> {
    if (!boardId) {
      throw new MondayApiError("Board ID must be provided to fetch board items");
    }

    const response = await this.client.query<{ boards: MondayBoard[] }>(
      GET_BOARD_ITEMS_QUERY,
      {
        boardId: [boardId],
        limit: options.limit || 100,
        cursor: options.cursor || null,
      }
    );

    const board = response.data?.boards?.[0];
    if (!board) {
      throw new MondayApiError(`Board with ID ${boardId} not found`);
    }

    const items = board.items_page?.items || [];
    const cursor = board.items_page?.cursor || null;

    return { board, items, cursor };
  }

  /**
   * Fetch live dynamic data for Board 1 (e.g. Leads Board).
   * Uses MONDAY_BOARD_1_ID environment variable by default if customBoardId is omitted.
   */
  public async getBoard1Data(
    options: FetchBoardItemsOptions = {},
    customBoardId?: string
  ): Promise<BoardDataResponse<Board1Item>> {
    const boardId =
      customBoardId || process.env.MONDAY_BOARD_1_ID || "";

    if (!boardId) {
      throw new MondayApiError(
        "Board 1 ID is missing. Set MONDAY_BOARD_1_ID in environment variables or pass customBoardId."
      );
    }

    const { board, items, cursor } = await this.getBoardItems(boardId, options);

    const mappedItems: Board1Item[] = items.map((rawItem) => {
      const { columnsById, columnsByTitle } = this.mapRawItemColumns(rawItem);
      return {
        id: rawItem.id,
        name: rawItem.name,
        createdAt: rawItem.created_at,
        updatedAt: rawItem.updated_at,
        group: rawItem.group,
        rawColumnValues: rawItem.column_values || [],
        columnsById,
        columnsByTitle,
      };
    });

    return {
      boardId: board.id,
      boardName: board.name,
      description: board.description,
      items: mappedItems,
      cursor,
      totalCount: mappedItems.length,
      fetchedAt: new Date().toISOString(),
    };
  }

  /**
   * Fetch live dynamic data for Board 2 (e.g. Deals / Projects Board).
   * Uses MONDAY_BOARD_2_ID environment variable by default if customBoardId is omitted.
   */
  public async getBoard2Data(
    options: FetchBoardItemsOptions = {},
    customBoardId?: string
  ): Promise<BoardDataResponse<Board2Item>> {
    const boardId =
      customBoardId || process.env.MONDAY_BOARD_2_ID || "";

    if (!boardId) {
      throw new MondayApiError(
        "Board 2 ID is missing. Set MONDAY_BOARD_2_ID in environment variables or pass customBoardId."
      );
    }

    const { board, items, cursor } = await this.getBoardItems(boardId, options);

    const mappedItems: Board2Item[] = items.map((rawItem) => {
      const { columnsById, columnsByTitle } = this.mapRawItemColumns(rawItem);
      return {
        id: rawItem.id,
        name: rawItem.name,
        createdAt: rawItem.created_at,
        updatedAt: rawItem.updated_at,
        group: rawItem.group,
        rawColumnValues: rawItem.column_values || [],
        columnsById,
        columnsByTitle,
      };
    });

    return {
      boardId: board.id,
      boardName: board.name,
      description: board.description,
      items: mappedItems,
      cursor,
      totalCount: mappedItems.length,
      fetchedAt: new Date().toISOString(),
    };
  }

  /**
   * Fetch details for a specific item by Item ID.
   */
  public async getItemById(itemId: string): Promise<MondayItem> {
    if (!itemId) {
      throw new MondayApiError("Item ID must be provided");
    }

    const response = await this.client.query<{ items: MondayItem[] }>(
      GET_ITEM_BY_ID_QUERY,
      { itemId: [itemId] }
    );

    const item = response.data?.items?.[0];
    if (!item) {
      throw new MondayApiError(`Item with ID ${itemId} not found`);
    }

    return item;
  }
}

/**
 * Singleton instance export for easy reuse across Next.js app routes and services.
 */
export const mondayService = new MondayService();
