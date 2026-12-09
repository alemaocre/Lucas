import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  adapter: vi.fn(),
  client: vi.fn(),
}));

vi.mock("@prisma/adapter-pg", () => ({
  PrismaPg: class {
    constructor(options: object) {
      mocks.adapter(options);
    }
  },
}));
vi.mock("../../src/generated/prisma/client.js", () => ({
  PrismaClient: class {
    constructor(options: object) {
      mocks.client(options);
    }
  },
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.clearAllMocks();
});

it("passa a configuração normal ao adaptador em desenvolvimento fora do Vitest", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VITEST", undefined);
  const connectionString = "postgresql://localhost:5433/fixture_development";
  vi.stubEnv("DATABASE_URL", connectionString);
  await import("../../src/lib/db.js");
  expect(mocks.adapter).toHaveBeenCalledWith({ connectionString });
  expect(mocks.client).toHaveBeenCalledOnce();
});

it("bloqueia a inicialização do Prisma no Vitest mesmo com NODE_ENV de desenvolvimento", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VITEST", "true");
  vi.stubEnv(
    "DATABASE_URL",
    "postgresql://localhost:5433/bootcamp_treinos_api",
  );
  await expect(import("../../src/lib/db.js")).rejects.toThrow(
    "Banco de testes inválido",
  );
  expect(mocks.adapter).not.toHaveBeenCalled();
  expect(mocks.client).not.toHaveBeenCalled();
});
