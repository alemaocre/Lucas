import { createHmac, randomUUID } from "node:crypto";

import { prisma } from "../../src/lib/db.js";

const userIds: string[] = [];

export const verifyTestDatabase = async () => {
  const [result] = await prisma.$queryRaw<Array<{ name: string }>>`
    SELECT current_database() AS name
  `;
  if (result?.name !== "bootcamp_treinos_test") {
    throw new Error("A conexão precisa usar o banco exclusivo de testes.");
  }
};

export const createUser = async (expired = false) => {
  const id = randomUUID();
  const token = randomUUID();
  const user = await prisma.user.create({
    data: {
      id,
      name: "Pessoa de teste",
      email: `${id}@example.test`,
      sessions: {
        create: {
          id: randomUUID(),
          token,
          expiresAt: new Date(Date.now() + (expired ? -60_000 : 3600_000)),
        },
      },
    },
  });
  userIds.push(user.id);
  const signature = createHmac("sha256", process.env.BETTER_AUTH_SECRET!)
    .update(token)
    .digest("base64");
  const cookie = `better-auth.session_token=${encodeURIComponent(`${token}.${signature}`)}`;
  return { id, headers: { cookie, host: "localhost:8080" } };
};

export const createDay = async (userId: string) => {
  const plan = await prisma.workoutPlan.create({
    data: {
      name: "Plano de teste",
      userId,
      workoutDays: {
        create: {
          name: "Segunda",
          weekDay: "MONDAY",
          estimatedDurationInSeconds: 600,
        },
      },
    },
    include: { workoutDays: true },
  });
  const [day] = plan.workoutDays;
  return {
    day,
    path: `/workout-plans/${plan.id}/days/${day.id}/sessions`,
  };
};

export const cleanFixtures = async () => {
  if (!userIds.length) return;
  await verifyTestDatabase();
  const owners = { userId: { in: userIds } };
  await prisma.$transaction([
    prisma.workoutExercise.deleteMany({ where: { workoutDay: { workoutPlan: owners } } }),
    prisma.workoutDay.deleteMany({ where: { workoutPlan: owners } }),
    prisma.workoutPlan.deleteMany({ where: owners }),
    prisma.user.deleteMany({ where: { id: { in: userIds } } }),
  ]);
  userIds.length = 0;
};
