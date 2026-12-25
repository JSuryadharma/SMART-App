import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { keepIds, sheetToSop, splitItems } from "./sheet";
import type { Sop } from "./types";
import { readWorkbook } from "./xlsx";

/** A workbook with the layout of the real SOP file and made-up content. */
async function sampleFile(edit?: (sheet: ExcelJS.Worksheet) => void) {
  const workbook = new ExcelJS.Workbook();
  workbook.addWorksheet("Notes");
  const sheet = workbook.addWorksheet("IBADAH");
  sheet.addRows([
    ["2 ORANG", "SC", "STAGEMAN KIRI"],
    ["H-1", "1. Kirim jadwal\n2. Print", "1. Baca jadwal"],
    [null, "D-DAY"],
    [new Date(Date.UTC(1899, 11, 30, 15, 20)), "BRIEFING INTERNAL SM"],
    ["Preparation (checksound)", null, "1. Cek mic\n2. Cek tirai"],
  ]);
  sheet.mergeCells("B3:C3");
  sheet.mergeCells("B4:C4");
  sheet.getCell("A4").numFmt = "hh:mm";
  edit?.(sheet);
  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}

async function importSample(edit?: (sheet: ExcelJS.Worksheet) => void) {
  const [sheet] = await readWorkbook(await sampleFile(edit));
  return sheetToSop(sheet);
}

function tasks(sop: Sop, division: string, label: string) {
  const divisionId = sop.divisions.find((d) => d.name === division)?.id;
  const slotId = sop.slots.find((s) => s.label === label)?.id;
  return sop.items
    .filter((i) => i.divisionId === divisionId && i.slotId === slotId)
    .map((i) => i.text);
}

describe("splitItems", () => {
  it("keeps unnumbered lines with the item above", () => {
    expect(splitItems("1. Briefing:\n- satu\n- dua\n\n2. Selesai")).toEqual([
      "Briefing:\n- satu\n- dua",
      "Selesai",
    ]);
  });

  it("puts a heading with the list that restarts below it", () => {
    expect(
      splitItems("Di ruang A:\n1. Cek\n2. Tes\nDi ruang B:\n1. Kembali"),
    ).toEqual(["Di ruang A:\nCek", "Tes", "Di ruang B:\nKembali"]);
  });

  it("does not split on numbers inside a line", () => {
    expect(splitItems("1. Nyalakan lampu 1, 2. Lalu cek")).toEqual([
      "Nyalakan lampu 1, 2. Lalu cek",
    ]);
  });
});

describe("importing a workbook", () => {
  it("reads positions, timeline and tasks, skipping unrelated sheets", async () => {
    const sop = await importSample();
    expect(sop.divisions.map((d) => [d.name, d.coordinator])).toEqual([
      ["SC", true],
      ["Stageman Kiri", false],
    ]);
    expect(sop.slots.map(({ label, sub, group }) => [label, sub, group])).toEqual(
      [
        ["H-1", "", "Before service"],
        ["15:20 · Briefing Internal SM", "", "D-Day"],
        ["Preparation", "checksound", "D-Day"],
      ],
    );
    expect(tasks(sop, "SC", "H-1")).toEqual(["Kirim jadwal", "Print"]);
    expect(tasks(sop, "SC", "Preparation")).toEqual([]);
  });

  it("gives a merged row to every position", async () => {
    const sop = await importSample();
    for (const name of ["SC", "Stageman Kiri"]) {
      expect(tasks(sop, name, "15:20 · Briefing Internal SM")).toEqual([
        "Briefing Internal SM",
      ]);
    }
  });

  it("keeps ids of unchanged content when importing again", async () => {
    const before = await importSample();
    const after = keepIds(
      await importSample((sheet) => {
        sheet.getCell("B2").value = "1. Baru\n2. Print";
      }),
      before,
    );
    expect(after.divisions).toEqual(before.divisions);
    expect(after.slots).toEqual(before.slots);
    const id = (sop: Sop, text: string) =>
      sop.items.find((i) => i.text === text)?.id;
    expect(id(after, "Print")).toBe(id(before, "Print"));
    expect(before.items.map((i) => i.id)).not.toContain(id(after, "Baru"));
  });
});
