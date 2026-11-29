import { describe, expect, it } from "vitest";
import { DOUBLE_TAP_MS, isDoubleTap, wishProgress } from "./wishlist-pins";

describe("isDoubleTap", () => {
  it("reconhece dois toques seguidos no mesmo marcador", () => {
    expect(isDoubleTap({ id: "a", at: 1000 }, { id: "a", at: 1000 + DOUBLE_TAP_MS - 1 })).toBe(true);
  });

  it("não exclui quando o segundo toque passa da janela de tempo", () => {
    expect(isDoubleTap({ id: "a", at: 1000 }, { id: "a", at: 1000 + DOUBLE_TAP_MS })).toBe(false);
  });

  it("não exclui quando o segundo toque é em outro marcador", () => {
    expect(isDoubleTap({ id: "a", at: 1000 }, { id: "b", at: 1100 })).toBe(false);
  });

  it("não exclui no primeiro toque, sem marcador anterior", () => {
    expect(isDoubleTap(null, { id: "a", at: 1000 })).toBe(false);
  });
});

describe("wishProgress", () => {
  it("conta apenas os marcadores HAVE como conquistados", () => {
    expect(wishProgress([{ status: "HAVE" }, { status: "WTB" }, { status: "OTW" }])).toEqual({
      have: 1,
      total: 3,
      percent: 33,
    });
  });

  it("retorna zero quando ainda não há marcadores", () => {
    expect(wishProgress([])).toEqual({ have: 0, total: 0, percent: 0 });
  });
});
