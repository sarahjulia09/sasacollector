import { describe, expect, it } from "vitest";
import { transportStatus } from "./transport-status";

describe("situação estimada do transporte", () => {
  it("só considera um nacional Em casa depois do frete nacional pago", () => {
    expect(transportStatus([{ kind: "frete_nac", amount: 20, paid: false }])).toBe("A caminho");
    expect(transportStatus([{ kind: "frete_nac", amount: 20, paid: true }])).toBe("Em casa");
  });

  it("só considera um internacional Em casa depois do frete final pago", () => {
    expect(transportStatus([{ kind: "frete1", amount: 30, paid: true }, { kind: "taxa", amount: 15, paid: true }])).toBe("Na GOM");
    expect(transportStatus([{ kind: "frete1", amount: 30, paid: true }, { kind: "taxa", amount: 15, paid: true }, { kind: "frete2", amount: 20, paid: true }])).toBe("Em casa");
  });

  it("não antecipa Em casa para um item apenas comprado", () => {
    expect(transportStatus([])).toBe("Comprado");
  });
});
