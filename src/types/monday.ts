/**
 * Type definitions for monday.com GraphQL API, Client, and Board Models
 */

// ==========================================
// Generic GraphQL API Payload Interfaces
// ==========================================

export interface MondayGraphQLErrorPayload {
  message: string;
  locations?: Array<{ line: number; column: number }>;
  path?: string[];
  extensions?: Record<string, unknown>;
}

export interface MondayGraphQLResponse<T = unknown> {
  data?: T;
  errors?: MondayGraphQLErrorPayload[];
  account_id?: number;
  error_code?: string;
  status_code?: number;
  error_message?: string;
}

// ==========================================
// Basic monday.com Domain Models
// ==========================================

export interface MondayUserAccount {
  id: string;
  name: string;
}

export interface MondayUser {
  id: string;
  name: string;
  email: string;
  account?: MondayUserAccount;
}

export interface MondayColumnValue {
  id: string;
  text: string | null;
  value: string | null;
  type?: string;
  title?: string;
}

export interface MondayGroup {
  id: string;
  title: string;
  color?: string;
  position?: string;
}

export interface MondayColumn {
  id: string;
  title: string;
  type: string;
}

export interface MondayItem {
  id: string;
  name: string;
  created_at?: string;
  updated_at?: string;
  state?: string;
  group?: MondayGroup;
  column_values: MondayColumnValue[];
}

export interface MondayItemsPage {
  cursor: string | null;
  items: MondayItem[];
}

export interface MondayBoard {
  id: string;
  name: string;
  description?: string;
  state?: string;
  board_folder_id?: string;
  items_count?: number;
  columns?: MondayColumn[];
  groups?: MondayGroup[];
  items_page?: MondayItemsPage;
}

// ==========================================
// Board-Specific Models (Board 1 & Board 2)
// ==========================================

/**
 * Model representing a parsed record from Board 1 (e.g. Lead / Inquiry Board)
 */
export interface Board1Item {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
  group?: MondayGroup;
  rawColumnValues: MondayColumnValue[];
  /** Helper map of columnId -> raw text value for easy dynamic field access */
  columnsById: Record<string, string | null>;
  /** Helper map of column title -> raw text value for easy dynamic field access */
  columnsByTitle: Record<string, string | null>;
}

/**
 * Model representing a parsed record from Board 2 (e.g. Project / Deal Board)
 */
export interface Board2Item {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
  group?: MondayGroup;
  rawColumnValues: MondayColumnValue[];
  /** Helper map of columnId -> raw text value for easy dynamic field access */
  columnsById: Record<string, string | null>;
  /** Helper map of column title -> raw text value for easy dynamic field access */
  columnsByTitle: Record<string, string | null>;
}

export interface BoardDataResponse<T> {
  boardId: string;
  boardName: string;
  description?: string;
  items: T[];
  cursor?: string | null;
  totalCount?: number;
  fetchedAt: string;
}

// ==========================================
// Configuration & Service Interfaces
// ==========================================

export interface MondayClientConfig {
  apiToken?: string;
  apiUrl?: string;
  timeoutMs?: number;
  maxRetries?: number;
  retryBackoffMs?: number;
}

export interface MondayConnectionStatus {
  connected: boolean;
  user?: MondayUser;
  checkedAt: string;
  error?: string;
}

export interface FetchBoardItemsOptions {
  limit?: number;
  cursor?: string;
  groupIds?: string[];
}
