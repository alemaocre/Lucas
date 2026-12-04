import dayjs from "dayjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  getHomeData,
  getUserTrainData,
} from "@/app/_lib/api/fetch-generated";

import { authClient } from "./auth-client";

export const getApiHeaders = async () => headers();

export const requireUser = async () => {
  const session = await authClient.getSession({
    fetchOptions: { headers: await headers() },
  });

  if (!session?.data?.user) {
    redirect("/auth");
  }

  return session.data.user;
};

export const ensureUserWithPlan = async () => {
  const user = await requireUser();
  const requestHeaders = await headers();

  const [homeData, trainData] = await Promise.all([
    getHomeData(dayjs().format("YYYY-MM-DD"), {
      headers: requestHeaders,
      cache: "no-store",
    }),
    getUserTrainData({
      headers: requestHeaders,
      cache: "no-store",
    }),
  ]);

  if (
    homeData.status !== 200 ||
    !homeData.data.activeWorkoutPlanId ||
    trainData.status !== 200
  ) {
    redirect("/onboarding");
  }

  return {
    user,
    homeData: homeData.data,
    trainData: trainData.data,
    requestHeaders,
  };
};
