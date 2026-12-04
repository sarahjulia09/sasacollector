import { expect, it } from "vitest";
import { binderPages } from "./binder-pages";

it("divide o fichário em folhas 2×2 de quatro bolsos", () => {
  expect(binderPages(Array.from({ length: 10 }, (_, index) => index)).map((page) => page.length)).toEqual([4, 4, 2]);
});

it("mantém a ordem dos itens sem alterar a coleção", () => {
  const items = ["pendente", "pago", "em casa"];
  expect(binderPages(items)).toEqual([["pendente", "pago", "em casa"]]);
  expect(items).toEqual(["pendente", "pago", "em casa"]);
  expect(binderPages([])).toEqual([]);
});
