import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';
import * as XLSX from 'xlsx';

export class DataProvider {
  static readJson(filePath: string): unknown {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  }

  static readCsv(filePath: string): Record<string, string>[] {
    return parse(readFileSync(filePath, 'utf8'), {
      columns: true,
      skip_empty_lines: true,
    }) as Record<string, string>[];
  }

  static readExcel(filePath: string): Record<string, unknown>[] {
    const workbook = XLSX.readFile(filePath);
    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
      throw new Error(`Excel workbook has no worksheets: ${filePath}`);
    }

    const worksheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, { header: 1 });
    const [headers, ...dataRows] = rows;

    if (!headers) {
      return [];
    }

    return dataRows.map((row) =>
      Object.fromEntries(
        headers.map((header, index) => [
          String(header ?? ''),
          row[index] ?? '',
        ]),
      ),
    );
  }
}
