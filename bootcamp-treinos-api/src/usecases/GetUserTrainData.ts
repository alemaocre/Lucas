import { NotFoundError } from "../errors/index.js";
import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
}

interface OutputDto {
  weightInGrams: number | null;
  heightInCm: number | null;
  age: number | null;
  bodyFatPercentage: number | null;
}

export class GetUserTrainData {
  async execute(dto: InputDto): Promise<OutputDto> {
    const user = await prisma.user.findUnique({
      where: { id: dto.userId },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const hasTrainData =
      user.weightInGrams !== null ||
      user.heightInCm !== null ||
      user.age !== null ||
      user.bodyFatPercentage !== null;

    if (!hasTrainData) {
      throw new NotFoundError("User train data not found");
    }

    return {
      weightInGrams: user.weightInGrams,
      heightInCm: user.heightInCm,
      age: user.age,
      bodyFatPercentage: user.bodyFatPercentage,
    };
  }
}
