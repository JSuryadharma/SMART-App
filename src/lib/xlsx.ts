import type { Cell, Worksheet } from "exceljs";
import type { Sheet } from "./sheet";

function cellText(cell: Cell): string {
  const value = cell.value;
  if (value instanceof Date) {
    // Excel times have no date; ExcelJS returns them as UTC on the epoch day.
    return value.getUTCFullYear() < 1901
      ? value.toISOString().slice(11, 16)
      : value.toISOString().slice(0, 10);
  }
  return cell.text.trim();
}

function readWorksheet(worksheet: Worksheet): Sheet | null {
  const header = worksheet.getRow(1);
  const divisions: string[] = [];
  for (let column = 2; cellText(header.getCell(column)); column++) {
    divisions.push(cellText(header.getCell(column)));
  }
  if (divisions.length === 0) return null;

  const rows: Sheet["rows"] = [];
  worksheet.eachRow((row, number) => {
    if (number === 1) return;
    const cells = divisions.map((_, index) => row.getCell(index + 2));
    const master = cells[0].master;
    rows.push({
      label: cellText(row.getCell(1)),
      cells: cells.map(cellText),
      spanning:
        cells.length > 1 && cells.every((cell) => cell.master === master),
    });
  });
  return { name: worksheet.name, divisions, rows };
}

/**
 * Reads every worksheet laid out like the SOP file: divisions across row 1 from
 * column B, timeline slots down column A, numbered tasks in the cells.
 */
export async function readWorkbook(data: ArrayBuffer): Promise<Sheet[]> {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(data);
  return workbook.worksheets.flatMap((worksheet) => {
    const sheet = readWorksheet(worksheet);
    return sheet && sheet.rows.length > 0 ? [sheet] : [];
  });
}
