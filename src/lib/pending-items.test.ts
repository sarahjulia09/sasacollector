import { expect, it } from "vitest";
import { paymentUrgency, pendingItemsByDueDate } from "./pending-items";

it("pending mural includes events and albums together, earliest deadline first", () => {
  const items = [
    { id: "album", era: "HOP", paid: false, due_date: "2026-11-30" },
    { id: "popup", era: "SKZOO Magic School", paid: false, due_date: "2026-11-25" },
    { id: "overdue", era: "ATE", paid: false, due_date: "2026-11-20" },
  ];
  expect(pendingItemsByDueDate(items).map((item) => item.id)).toEqual(["overdue", "popup", "album"]);
  expect(items.map((item) => item.id)).toEqual(["album", "popup", "overdue"]);
});

it("paid items disappear from the mural without removing them from the collection", () => {
  const items = [
    { id: "paid", paid: true, due_date: "2026-11-20" },
    { id: "pending", paid: false, due_date: "2026-11-25" },
  ];
  expect(pendingItemsByDueDate(items).map((item) => item.id)).toEqual(["pending"]);
  expect(items).toHaveLength(2);
});

it("items without deadlines stay visible after dated pending items", () => {
  expect(pendingItemsByDueDate([
    { id: "undated", paid: false, due_date: null },
    { id: "dated", paid: false, due_date: "2026-11-25" },
  ]).map((item) => item.id)).toEqual(["dated", "undated"]);
});

it("destaca como atrasado apenas um prazo anterior a hoje", () => {
  const today = new Date(2026, 11, 1, 12);
  expect(paymentUrgency({ paid: false, due_date: "2026-11-30" }, today)).toBe("overdue");
  expect(paymentUrgency({ paid: false, due_date: "2026-12-01" }, today)).toBe("soon");
});

it("destaca prazos de até dois dias sem destacar os mais distantes", () => {
  const today = new Date(2026, 11, 1, 12);
  expect(paymentUrgency({ paid: false, due_date: "2026-12-02" }, today)).toBe("soon");
  expect(paymentUrgency({ paid: false, due_date: "2026-12-03" }, today)).toBe("soon");
  expect(paymentUrgency({ paid: false, due_date: "2026-12-04" }, today)).toBe("later");
});

it("não destaca itens pagos nem pendências sem prazo", () => {
  const today = new Date(2026, 11, 1, 12);
  expect(paymentUrgency({ paid: true, due_date: "2026-11-30" }, today)).toBe("later");
  expect(paymentUrgency({ paid: false, due_date: null }, today)).toBe("later");
});

it("usa a próxima cobrança para definir a urgência do item", () => {
  const today = new Date(2026, 11, 1, 12);
  expect(paymentUrgency({
    paid: false,
    amount: 45,
    item_paid: true,
    due_date: "2026-12-20",
    stages: [{ kind: "frete1", amount: 18, due_date: "2026-12-02", paid: false }],
  }, today)).toBe("soon");
});

it("paid item dates do not outrank an earlier shipping charge", () => {
  const items = [
    { id: "later-shipping", paid: false, amount: 45, item_paid: true, due_date: "2026-11-01", stages: [
      { kind: "frete1", amount: 18, due_date: "2026-11-30", paid: false },
    ] },
    { id: "earlier-item", paid: false, amount: 20, item_paid: false, due_date: "2026-11-28", stages: [] },
  ];
  expect(pendingItemsByDueDate(items).map((item) => item.id)).toEqual(["earlier-item", "later-shipping"]);
});
