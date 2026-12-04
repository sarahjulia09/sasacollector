import { describe, expect, it } from "vitest";
import { canConfirmReceipt, transportStatus } from "./transport-status";

const nationalShipping = [{ kind: "frete_nac", amount: 20, due_date: null, paid: true }];
const internationalStages = [
  { kind: "frete1", amount: 30, due_date: null, paid: true },
  { kind: "taxa", amount: 15, due_date: null, paid: true },
  { kind: "frete2", amount: 20, due_date: null, paid: true },
];

describe("situação estimada do transporte", () => {
  it("mantém um nacional A caminho depois do frete nacional pago", () => {
    expect(transportStatus([{ kind: "frete_nac", amount: 20, paid: false }])).toBe("A caminho");
    expect(transportStatus(nationalShipping)).toBe("A caminho");
  });

  it("só considera um nacional Em casa após a confirmação manual de recebimento", () => {
    expect(transportStatus(nationalShipping, "2026-12-04T12:00:00Z")).toBe("Em casa");
  });

  it("mantém um internacional A caminho depois do frete final pago", () => {
    expect(transportStatus(internationalStages)).toBe("A caminho");
  });

  it("só considera um internacional Em casa após a confirmação manual de recebimento", () => {
    expect(transportStatus(internationalStages, "2026-12-04T12:00:00Z")).toBe("Em casa");
  });

  it("não antecipa Em casa para um item apenas comprado ou sem frete final", () => {
    expect(transportStatus([], "2026-12-04T12:00:00Z")).toBe("Comprado");
    expect(transportStatus(internationalStages.slice(0, 2), "2026-12-04T12:00:00Z")).toBe("Na GOM");
    expect(transportStatus([])).toBe("Comprado");
  });
});

describe("confirmação de recebimento", () => {
  it("oferece Chegou quando item e frete final estão pagos", () => {
    expect(canConfirmReceipt({ amount: 50, due_date: null, item_paid: true, stages: nationalShipping, received_at: null })).toBe(true);
  });

  it("não oferece Chegou enquanto existe pagamento pendente", () => {
    expect(canConfirmReceipt({ amount: 50, due_date: null, item_paid: false, stages: nationalShipping, received_at: null })).toBe(false);
  });

  it("não oferece Chegou sem frete final pago ou após o recebimento", () => {
    expect(canConfirmReceipt({ amount: 50, due_date: null, item_paid: true, stages: internationalStages.slice(0, 2), received_at: null })).toBe(false);
    expect(canConfirmReceipt({ amount: 50, due_date: null, item_paid: true, stages: nationalShipping, received_at: "2026-12-04T12:00:00Z" })).toBe(false);
  });
});
