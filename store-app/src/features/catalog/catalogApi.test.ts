import { buildProductsQueryString } from "./catalogApi";
import { formatEditDisplay, resolveProductImageSource } from "./media";

describe("catalogApi helpers", () => {
  it("builds clean query strings omitting empty and undefined filters", () => {
    expect(buildProductsQueryString()).toBe("");
    expect(buildProductsQueryString({ q: "   ", page: 0, size: 12 })).toBe(
      "?page=0&size=12",
    );
    expect(
      buildProductsQueryString({
        q: "tweed",
        categorySlug: "dresses",
        editionCode: "1023",
        editLabel: "ASA_EDIT",
        minPrice: 1000000,
        maxPrice: 4000000,
        page: 1,
        size: 6,
        sort: "price,asc",
      }),
    ).toBe(
      "?q=tweed&categorySlug=dresses&editionCode=1023&editLabel=ASA_EDIT&minPrice=1000000&maxPrice=4000000&page=1&size=6&sort=price%2Casc",
    );
  });

  it("keeps real remote image URLs and resolves dev seed placeholder URLs to local assets", () => {
    expect(
      resolveProductImageSource(
        "ribbon-tweed-mini-dress",
        "https://cdn.snidel-store.vn/ribbon.webp",
      ),
    ).toEqual({ uri: "https://cdn.snidel-store.vn/ribbon.webp" });

    const localResolved = resolveProductImageSource(
      "ribbon-tweed-mini-dress",
      "https://snidel.com/assets/snidel-1023-ribbon-tweed-blush.jpg",
    );
    expect(localResolved).toBeDefined();
    expect(typeof localResolved === "object" && "uri" in localResolved).toBe(false);
  });

  it("formats editionCode and editLabel for display", () => {
    expect(formatEditDisplay("1023", "ASA_EDIT")).toBe("1023 · ASA EDIT");
    expect(formatEditDisplay("1201", null)).toBe("1201");
    expect(formatEditDisplay(null, "DUO_EDIT")).toBe("DUO EDIT");
    expect(formatEditDisplay(null, null)).toBeUndefined();
  });
});
