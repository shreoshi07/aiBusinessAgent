import fs from "fs/promises";
import path from "path";
import { parseCsvContent } from "./parser";

export interface DealTrackerRecord {
  "Deal Name"?: string;
  "Owner code"?: string;
  "Client Code"?: string;
  "Deal Status"?: string;
  "Close Date (A)"?: string;
  "Closure Probability"?: string;
  "Masked Deal value"?: string;
  "Tentative Close Date"?: string;
  "Deal Stage"?: string;
  "Product deal"?: string;
  "Sector/service"?: string;
  "Created Date"?: string;
  [key: string]: string | undefined;
}

export interface WorkOrderTrackerRecord {
  "Deal name masked"?: string;
  "Customer Name Code"?: string;
  "Serial #"?: string;
  "Nature of Work"?: string;
  "Execution Status"?: string;
  "Document Type"?: string;
  "Sector"?: string;
  "Type of Work"?: string;
  "Amount in Rupees (Excl of GST) (Masked)"?: string;
  "Billing Status"?: string;
  [key: string]: string | undefined;
}

export interface CsvDatasetResponse<T> {
  filename: string;
  title: string;
  totalRows: number;
  headers: string[];
  rows: T[];
  loadedAt: string;
}

export class CsvDataService {
  private dataDir: string;

  constructor() {
    this.dataDir = path.join(process.cwd(), "data");
  }

  /**
   * Helper to safely read file content
   */
  private async readCsvFile(filename: string): Promise<string> {
    const filePath = path.join(this.dataDir, filename);
    try {
      const content = await fs.readFile(filePath, "utf-8");
      return content;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Failed to read CSV file ${filename}: ${msg}`);
    }
  }

  /**
   * Read and parse Deal Tracker CSV file
   */
  public async getDealTrackerData(): Promise<CsvDatasetResponse<DealTrackerRecord>> {
    const filename = "Deal funnel Data.xlsx - Deal tracker.csv";
    const content = await this.readCsvFile(filename);
    const { headers, rows } = parseCsvContent<DealTrackerRecord>(content);

    return {
      filename,
      title: "Deal Tracker / Sales Pipeline",
      totalRows: rows.length,
      headers,
      rows,
      loadedAt: new Date().toISOString(),
    };
  }

  /**
   * Read and parse Work Order Tracker CSV file
   */
  public async getWorkOrderTrackerData(): Promise<CsvDatasetResponse<WorkOrderTrackerRecord>> {
    const filename = "Work_Order_Tracker Data.xlsx - work order tracker.csv";
    const content = await this.readCsvFile(filename);
    const { headers, rows } = parseCsvContent<WorkOrderTrackerRecord>(content);

    return {
      filename,
      title: "Work Order Tracker / Fulfillment",
      totalRows: rows.length,
      headers,
      rows,
      loadedAt: new Date().toISOString(),
    };
  }

  /**
   * Get summary metadata for all local CSV datasets
   */
  public async getCsvSummary() {
    const deals = await this.getDealTrackerData();
    const workOrders = await this.getWorkOrderTrackerData();

    return {
      datasets: [
        {
          key: "deals",
          title: deals.title,
          filename: deals.filename,
          rowCount: deals.totalRows,
          columnCount: deals.headers.length,
        },
        {
          key: "workOrders",
          title: workOrders.title,
          filename: workOrders.filename,
          rowCount: workOrders.totalRows,
          columnCount: workOrders.headers.length,
        },
      ],
      loadedAt: new Date().toISOString(),
    };
  }
}

export const csvDataService = new CsvDataService();
