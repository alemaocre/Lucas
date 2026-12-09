import { expect, it } from "vitest";

import { validateTestDatabaseUrl } from "../../src/lib/test-database.js";

it("aceita a URL local do banco exclusivo de teste", () => {
  const url = "postgresql://localhost:5433/bootcamp_treinos_test";
  expect(validateTestDatabaseUrl(url)).toBe(url);
});

it.each([
  undefined,
  "",
  "inválida",
  "postgresql://localhost:5433/bootcamp_treinos_api",
  "postgresql://localhost:5433/bootcamp_treinos_test_backup",
  "postgresql://localhost:5432/bootcamp_treinos_test",
  "postgresql://192.0.2.1:5433/bootcamp_treinos_test",
  "postgresql://localhost:5433/bootcamp_treinos_test?dbname=bootcamp_treinos_api",
  "postgresql://localhost:5433/bootcamp_treinos_test#fragment",
  "https://localhost:5433/bootcamp_treinos_test",
])("bloqueia destino inválido %s", (url) => {
  expect(() => validateTestDatabaseUrl(url)).toThrow("Banco de testes inválido");
});
