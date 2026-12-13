import { formatDateTimeVN, formatDateVN, formatVnd } from "./format";

describe("formatVnd", () => {
  it("formats zero correctly", () => {
    const result = formatVnd(0).replace(/\u00a0/g, " ");
    expect(result).toBe("0 ₫");
  });

  it("formats thousands and millions with Vietnamese grouping", () => {
    expect(formatVnd(350000).replace(/\u00a0/g, " ")).toBe("350.000 ₫");
    expect(formatVnd(2450000).replace(/\u00a0/g, " ")).toBe("2.450.000 ₫");
  });

  it("handles non-finite values safely", () => {
    expect(formatVnd(Number.NaN).replace(/\u00a0/g, " ")).toBe("0 ₫");
  });
});

describe("formatDateTimeVN & formatDateVN", () => {
  it("converts UTC timestamp to Asia/Ho_Chi_Minh (UTC+7)", () => {
    // 2026-12-13T18:30:00Z -> 2026-12-14 01:30 in UTC+7
    const formatted = formatDateTimeVN("2026-12-13T18:30:00Z");
    expect(formatted).toContain("14/12/2026");
    expect(formatted).toContain("01:30");

    const dateOnly = formatDateVN("2026-12-13T18:30:00Z");
    expect(dateOnly).toBe("14/12/2026");
  });

  it("returns placeholder for invalid dates", () => {
    expect(formatDateTimeVN("not-a-date")).toBe("—");
    expect(formatDateVN("invalid")).toBe("—");
  });
});
