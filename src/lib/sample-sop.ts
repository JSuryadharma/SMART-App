import { sheetToSop } from "./sheet";
import type { Sop } from "./types";

/**
 * Made-up checklist for trying the app before Firebase is set up. The real SOP
 * is imported from Excel in Settings and is not kept in this repository.
 */
export function sampleSop(): Sop {
  const everyone = (label: string, title: string) => ({
    label,
    cells: [title, title, title],
    spanning: true,
  });
  return sheetToSop({
    name: "Sample",
    divisions: ["SC", "STAGEMAN KIRI", "STAGEMAN KANAN"],
    rows: [
      {
        label: "H-1",
        cells: [
          "1. Contoh: kirim rundown\n2. Contoh: cek jadwal tim",
          "1. Contoh: baca rundown\n2. Contoh: isi baterai HT",
          "1. Contoh: baca rundown\n2. Contoh: isi baterai HT",
        ],
        spanning: false,
      },
      { label: "", cells: ["D-DAY", "", ""], spanning: true },
      everyone("15:00", "BRIEFING"),
      {
        label: "Preparation (checksound)",
        cells: [
          "1. Contoh: cek materi\n2. Contoh: cek lampu",
          "1. Contoh: siapkan sisi kiri\n2. Contoh: cek mic\n3. Contoh: tutup tirai",
          "1. Contoh: siapkan sisi kanan\n2. Contoh: cek mic",
        ],
        spanning: false,
      },
      {
        label: "Clearing",
        cells: [
          "1. Contoh: evaluasi tim",
          "1. Contoh: kembalikan HT",
          "1. Contoh: kembalikan HT",
        ],
        spanning: false,
      },
    ],
  });
}
