import { getOrCreateConversation as apiGetOrCreateConversation } from "./backend-api";

export const getOrCreateConversation = async (
  memberOneId: string,
  memberTwoId: string
) => {
  return apiGetOrCreateConversation(memberOneId, memberTwoId);
};
