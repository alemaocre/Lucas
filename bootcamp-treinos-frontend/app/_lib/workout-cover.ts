const coverByWeekDay: Record<string, string> = {
  MONDAY: "/images/cover-lower.jpg",
  TUESDAY: "/images/cover-upper-pull.jpg",
  THURSDAY: "/images/cover-lower-squat.jpg",
  FRIDAY: "/images/cover-upper-push.jpg",
};

interface GetWorkoutCoverInput {
  weekDay: string;
  isRest: boolean;
  coverImageUrl?: string | null;
}

export const getWorkoutCover = ({
  weekDay,
  isRest,
  coverImageUrl,
}: GetWorkoutCoverInput) => {
  if (coverImageUrl) {
    return coverImageUrl;
  }

  if (isRest) {
    return undefined;
  }

  return coverByWeekDay[weekDay] ?? "/images/cover-upper-push.jpg";
};
