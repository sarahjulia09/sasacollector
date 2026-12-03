import { expect, it } from "vitest";
import { binderPages } from "./binder-pages";

it("divide o fichário em folhas de nove bolsos", () => {
  expect(binderPages(Array.from({ length: 20 }, (_, index) => index)).map((page) => page.length)).toEqual([9, 9, 2]);
});

it("mantém a ordem dos itens sem alterar a coleção", () => {
  const items = ["pendente", "pago", "em casa"];
  expect(binderPages(items)).toEqual([["pendente", "pago", "em casa"]]);
  expect(items).toEqual(["pendente", "pago", "em casa"]);
  expect(binderPages([])).toEqual([]);
});