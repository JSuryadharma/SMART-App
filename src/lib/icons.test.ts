import { expect, it } from "vitest";
import { positionIcon, serviceIcon } from "./icons";

it("picks an icon from the name, with a fallback for new ones", () => {
  const position = (name: string, coordinator = false) =>
    positionIcon({ id: name, name, coordinator });
  expect(position("SC", true)).toBe("coordinator");
  expect(position("Stageman Kiri")).toBe("left");
  expect(position("SM Multimedia")).toBe("video");
  expect(position("Usher")).toBe("person");
  expect(serviceIcon("Ibadah Biasa")).toBe("church");
  expect(serviceIcon("Ibadah Perjamuan Kudus")).toBe("communion");
  expect(serviceIcon("Natal")).toBe("calendar");
});
