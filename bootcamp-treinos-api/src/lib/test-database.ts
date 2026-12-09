export const validateTestDatabaseUrl = (value: string | undefined): string => {
  const url = URL.parse(value ?? "");
  if (
    !url ||
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.port !== "5433" ||
    url.pathname !== "/bootcamp_treinos_test" ||
    url.search ||
    url.hash
  ) {
    throw new Error("Banco de testes inválido. Use bootcamp_treinos_test na porta local 5433.");
  }

  return url.href;
};
