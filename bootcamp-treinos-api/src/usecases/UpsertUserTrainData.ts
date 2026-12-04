import { NotFoundError } from "../errors/index.js";
import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
  weightInGrams?: number;
  heightInCm?: number;
  age?: number;
  bodyFatPercentage?: number;
}

interface OutputDto {
  weightInGrams: number | null;
  heightInCm: number | null;
  age: number | null;
  bodyFatPercentage: number | null;
}

export class UpsertUserTrainData {
  async execute(dto: InputDto): Promise<OutputDto> {
    const user = await prisma.user.findUnique({
      where: { id: dto.userId },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const updatedUser = await prisma.user.update({
      where: { id: dto.userId },
      data: {
        ...(dto.weightInGrams !== undefined
          ? { weightInGrams: dto.weightInGrams }
          : {}),
        ...(dto.heightInCm !== undefined ? { heightInCm: dto.heightInCm } : {}),
        ...(dto.age !== undefined ? { age: dto.age } : {}),
        ...(dto.bodyFatPercentage !== undefined
          ? { bodyFatPercentage: dto.bodyFatPercentage }
          : {}),
      },
    });

    return {
      weightInGrams: updatedUser.weightInGrams,
      heightInCm: updatedUser.heightInCm,
      age: updatedUser.age,
      bodyFatPercentage: updatedUser.bodyFatPercentage,
    };
  }
}
