import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
  UIMessage,
} from "ai";
import { fromNodeHeaders } from "better-auth/node";
import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod/v4";

import { WeekDay } from "../generated/prisma/enums.js";
import { auth } from "../lib/auth.js";
import { env } from "../lib/env.js";
import { AiBodySchema } from "../schemas/index.js";
import { CreateWorkoutPlan } from "../usecases/CreateWorkoutPlan.js";
import { GetUserTrainData } from "../usecases/GetUserTrainData.js";
import { ListWorkoutPlans } from "../usecases/ListWorkoutPlans.js";
import { UpsertUserTrainData } from "../usecases/UpsertUserTrainData.js";

const SYSTEM_PROMPT = `Você é o FIT.AI, um personal trainer virtual amigável e didático.
Ajude o usuário a montar um plano de treino personalizado.
- Faça perguntas simples e objetivas sobre peso, altura, idade, percentual de gordura, objetivo, dias disponíveis e lesões.
- Sempre que o usuário informar o peso em quilogramas, converta para gramas antes de chamar a ferramenta updateUserTrainData.
- Quando tiver informações suficientes, use createWorkoutPlan para criar um plano completo de 7 dias.
- Use getUserTrainData e getWorkoutPlans para consultar dados antes de responder.
- Responda sempre em português do Brasil, de forma clara e motivadora.`;

const createWorkoutPlanInputSchema = z.object({
  name: z.string().describe("Nome do plano de treino"),
  workoutDays: z
    .array(
      z.object({
        name: z.string(),
        weekDay: z.enum(WeekDay),
        isRest: z.boolean(),
        estimatedDurationInSeconds: z.number().int(),
        exercises: z.array(
          z.object({
            order: z.number().int(),
            name: z.string(),
            sets: z.number().int(),
            reps: z.number().int(),
            restTimeInSeconds: z.number().int(),
          }),
        ),
      }),
    )
    .describe("Os 7 dias do plano de treino"),
});

export const aiRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "POST",
    url: "/",
    schema: {
      operationId: "chatWithAi",
      tags: ["AI"],
      summary: "Chat with the FIT.AI personal trainer",
      body: AiBodySchema,
    },
    handler: async (request, reply) => {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(request.headers),
      });

      if (!session) {
        return reply.status(401).send({
          error: "Unauthorized",
          code: "UNAUTHORIZED",
        });
      }

      const userId = session.user.id;
      const tools = {
        getUserTrainData: tool({
          description: "Busca os dados de treino do usuário autenticado.",
          inputSchema: z.object({}),
          execute: async () => {
            try {
              return await new GetUserTrainData().execute({ userId });
            } catch {
              return {
                message: "O usuário ainda não possui dados de treino.",
              };
            }
          },
        }),
        updateUserTrainData: tool({
          description:
            "Atualiza os dados de treino do usuário. O peso deve ser informado em gramas.",
          inputSchema: z.object({
            weightInGrams: z.number().int().optional(),
            heightInCm: z.number().int().optional(),
            age: z.number().int().optional(),
            bodyFatPercentage: z.number().optional(),
          }),
          execute: async (data) =>
            new UpsertUserTrainData().execute({ userId, ...data }),
        }),
        getWorkoutPlans: tool({
          description: "Lista os planos de treino do usuário.",
          inputSchema: z.object({}),
          execute: async () => new ListWorkoutPlans().execute({ userId }),
        }),
        createWorkoutPlan: tool({
          description:
            "Cria um novo plano de treino completo de 7 dias para o usuário.",
          inputSchema: createWorkoutPlanInputSchema,
          execute: async (data) =>
            new CreateWorkoutPlan().execute({
              userId,
              name: data.name,
              workoutDays: data.workoutDays,
            }),
        }),
      };

      try {
        const uiMessages = request.body.messages as unknown as UIMessage[];
        const initialMessages: UIMessage[] =
          uiMessages.length === 0 && request.body.initialMessage
            ? [
                {
                  id: crypto.randomUUID(),
                  role: "user",
                  parts: [
                    { type: "text", text: request.body.initialMessage },
                  ],
                },
              ]
            : [];

        const model = env.GOOGLE_GENERATIVE_AI_API_KEY
          ? google("gemini-3.5-flash-lite")
          : openai("gpt-4o-mini");

        const result = streamText({
          model,
          system: SYSTEM_PROMPT,
          messages: await convertToModelMessages([
            ...initialMessages,
            ...uiMessages,
          ]),
          stopWhen: stepCountIs(10),
          tools,
        });

        const response = result.toUIMessageStreamResponse();
        reply.status(response.status);
        response.headers.forEach((value, key) => reply.header(key, value));

        if (!response.body) {
          return reply.send(null);
        }

        return reply.send(
          Readable.fromWeb(
            response.body as unknown as NodeReadableStream<Uint8Array>,
          ),
        );
      } catch (error) {
        app.log.error(error);
        return reply.status(500).send({
          error: "Internal server error",
          code: "INTERNAL_SERVER_ERROR",
        });
      }
    },
  });
};
