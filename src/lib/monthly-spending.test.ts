import { describe, expect, it } from "vitest";
import { monthlySpending, shiftMonth, type SpendingItem } from "./monthly-spending";
const item: SpendingItem = { id: "a", description: "Photocard", amount: 120, item_paid: true, due_date: "2026-12-10", stages: [{ kind: "frete1", amount: 60, paid: false, due_date: "2026-12-12" }, { kind: "frete2", amount: 30, paid: false, due_date: "2027-01-10" }, { kind: "taxa", amount: 0, paid: false, due_date: null }] };
const today = new Date(2026, 11, 10);
describe("monthly spending", () => {
 it("counts each item and shipping in its own deadline month", () => { const s = monthlySpending([item], "2026-12-01", 300, today); expect(s.paid).toBe(120); expect(s.pending).toBe(60); expect(s.total).toBe(180); expect(s.available).toBe(120); expect(s.charges).toHaveLength(2); expect(monthlySpending([item], "2027-01-01", null, today).pending).toBe(30); });
 it("shows overspending instead of clamping available money", () => { expect(monthlySpending([item], "2026-12-01", 150, today).available).toBe(-30); });
 it("has no balance when the limit is disabled", () => { expect(monthlySpending([item], "2026-12-01", null, today).available).toBeNull(); });
 it("keeps undated charges out of monthly history and ignores empty placeholders", () => { const s = monthlySpending([{ ...item, due_date: null, stages: [{ kind: "taxa", amount: 0, paid: false, due_date: null }] }], "2026-12-01", 300, today); expect(s.total).toBe(0); expect(s.undated).toBe(1); });
 it("keeps global overdue and next-seven-day warnings while browsing past months", () => { const s = monthlySpending([{ ...item, item_paid: false, due_date: "2026-12-09" }], "2026-11-01", null, today); expect(s.overdue).toBe(120); expect(s.soon).toBe(60); expect(s.charges).toHaveLength(0); });
 it("moves between months across year boundaries", () => { expect(shiftMonth("2026-12-01", 1)).toBe("2027-01-01"); expect(shiftMonth("2027-01-01", -1)).toBe("2026-12-01"); });
});
