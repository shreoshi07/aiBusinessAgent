import { describe, expect, it, vi } from "vitest";
import { GET } from "./route";

vi.mock("@/lib/csv/service", () => ({
  csvDataService: {
    getDealTrackerData: vi.fn().mockResolvedValue({
      rows: [{ "Deal Status": "Won", "Masked Deal value": "100000" }],
    }),
    getWorkOrderTrackerData: vi.fn().mockResolvedValue({
      rows: [{
        "Amount in Rupees (Excl of GST) (Masked)": "50000",
        "Billed Value in Rupees (Excl of GST.) (Masked)": "40000",
        "Amount to be billed in Rs. (Exl. of GST) (Masked)": "10000",
        "Collected Amount in Rupees (Incl of GST.) (Masked)": "30000",
      }],
    }),
  },
}));

describe("metrics API route", () => {
  it("returns success and metrics payload for valid datasets", async () => {
    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
    expect(payload.data).toBeDefined();
    expect(payload.data.revenue.totalWonValue).toBe(100000);
  });
});
