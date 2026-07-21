/**
 * Lightweight, robust CSV Parser
 * Handles quoted fields, escaped double quotes (""), and varied line breaks (\r\n, \n).
 */

/**
 * Parse a raw CSV row string into individual field values.
 */
export function parseCsvRow(rowText: string): string[] {
  const fields: string[] = [];
  let currentField = "";
  let inQuotes = false;
  let i = 0;

  while (i < rowText.length) {
    const char = rowText[i];
    const nextChar = rowText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped double quote inside quoted string ("")
        currentField += '"';
        i += 2;
        continue;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i++;
        continue;
      }
    }

    if (char === "," && !inQuotes) {
      // End of field
      fields.push(currentField.trim());
      currentField = "";
      i++;
      continue;
    }

    currentField += char;
    i++;
  }

  fields.push(currentField.trim());
  return fields;
}

/**
 * Parse full raw CSV content into array of key-value records.
 */
export function parseCsvContent<T = Record<string, string>>(
  csvText: string
): { headers: string[]; rows: T[] } {
  if (!csvText || !csvText.trim()) {
    return { headers: [], rows: [] };
  }

  // Standardize line endings and split rows
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .filter((line) => line.trim().length > 0);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  // Find first non-empty header line (skipping blank prefix lines if any)
  let headerIndex = 0;
  while (headerIndex < lines.length && !lines[headerIndex].replace(/,/g, "").trim()) {
    headerIndex++;
  }

  if (headerIndex >= lines.length) {
    return { headers: [], rows: [] };
  }

  const headers = parseCsvRow(lines[headerIndex]).map((h, idx) =>
    h ? h : `Column_${idx + 1}`
  );

  const rows: T[] = [];

  for (let i = headerIndex + 1; i < lines.length; i++) {
    const rawLine = lines[i];

    // Skip empty separator lines
    if (!rawLine.replace(/,/g, "").trim()) continue;

    const values = parseCsvRow(rawLine);
    const rowObj: Record<string, string> = {};

    headers.forEach((header, index) => {
      rowObj[header] = values[index] !== undefined ? values[index] : "";
    });

    rows.push(rowObj as T);
  }

  return { headers, rows };
}
