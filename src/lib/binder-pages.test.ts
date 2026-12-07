import { expect, it } from "vitest";
import { binderPages, binderOrder, moveBinderCard } from "./binder-pages";

it("divide o fichário em folhas 2×2 de quatro bolsos", () => {
  expect(binderPages(Array.from({ length: 10 }, (_, index) => index)).map((page) => page.length)).toEqual([4, 4, 2]);
});

it("mantém a ordem dos itens sem alterar a coleção", () => {
  const items = ["pendente", "pago", "em casa"];
  expect(binderPages(items)).toEqual([["pendente", "pago", "em casa"]]);
  expect(items).toEqual(["pendente", "pago", "em casa"]);
  expect(binderPages([])).toEqual([]);
});

it("preenche quatro bolsos continuamente entre eras, sem vazios intermediários", () => {
  const recent = [{ id: "a", era: "nova" }, { id: "b", era: "nova" }];
  const old = [{ id: "c", era: "antiga" }, { id: "d", era: "antiga" }, { id: "e", era: "antiga" }];
  expect(binderPages(binderOrder([...recent, ...old], null)).map((page) => page.map((item) => item.id))).toEqual([["a", "b", "c", "d"], ["e"]]);
});

it("aplica a ordem personalizada, ignora IDs externos e duplicados e inclui novos cards", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "novo" }];
  expect(binderOrder(items, ["b", "externo", "b", "a"]).map((item) => item.id)).toEqual(["b", "a", "novo"]);
  expect(binderOrder(items, null)).toEqual(items);
});

it("move um card entre folhas sem perder cards nem alterar a base por era", () => {
  const base = ["a", "b", "c", "d", "e"];
  expect(moveBinderCard(base, 4, 0)).toEqual(["e", "a", "b", "c", "d"]);
  expect(base).toEqual(["a", "b", "c", "d", "e"]);
  expect(moveBinderCard(base, 0, 9)).toEqual(base);
});
