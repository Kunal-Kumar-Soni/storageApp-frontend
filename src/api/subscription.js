import { axiosWithCreds } from "./axiosInstances";

export const createSubscription = async (planId) => {
  const { data } = await axiosWithCreds.post(`/subscriptions`, { planId });
  return data;
};

export const getSubscription = async (signal) => {
  const { data } = await axiosWithCreds.get(`/subscriptions`, { signal });
  return data;
};

export async function loadPlanMembership({ request }) {
  try {
    const data = await getSubscription(request.signal);
    return data.subscribedPlanIds;
  } catch (error) {
    if (request.signal.aborted) throw error;
    if (error.response?.status === 401) return [];
    return null;
  }
}
