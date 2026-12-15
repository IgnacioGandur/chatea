import conversationModel from "./conversation.model";
import type { Prisma } from "../../generated/prisma/client";
import type {
    createConversationInclude,
    getConversationByIdInclude,
    getUserConversationInclude,
    getUserConversationsPageInclude,
} from "./conversation.includes";

export type GetCurrentConversation = NonNullable<
    Awaited<ReturnType<typeof conversationModel.getCurrentConversation>>
>;

export type UserConversationsPage = {
    conversations: Prisma.ConversationGetPayload<{
        include: typeof getUserConversationsPageInclude;
    }>[];
    nextCursor: number | null;
};

export type CreateConversation = Prisma.ConversationGetPayload<{
    include: typeof createConversationInclude;
}>;

export type GetUserConversations = Prisma.ConversationGetPayload<{
    include: typeof getUserConversationInclude;
}>;

export type GetConversationById = {
    conversation: Prisma.ConversationGetPayload<{
        include: typeof getConversationByIdInclude;
    }>;
    nextCursor: number | null;
    hasMoreMessages: boolean;
} | null;
