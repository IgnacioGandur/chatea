import { messagesPageSize } from "./pageSizes";
import { conversationsPageSize } from "./pageSizes";
import prisma from "./prisma";
import type {
    PrismaClient,
    Prisma,
    Conversation as ConversationType,
} from "../../generated/prisma/client";
import type {
    GetConversationById,
    GetUserConversations,
    UserConversationsPage,
} from "./conversation.types";
import { getUserConversationsPageInclude } from "./conversation.includes";

class Conversation {
    prisma: PrismaClient;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
    }

    async getById(conversationId: number) {
        return await this.prisma.conversation.findUnique({
            where: {
                id: conversationId,
            },
        });
    }

    async getCurrentConversation(conversationId: number, userId: number) {
        return await this.prisma.$transaction(async (tx) => {
            const participant = await tx.participant.findUnique({
                where: {
                    userId_conversationId: {
                        userId,
                        conversationId,
                    },
                },
            });

            if (!participant) return null;

            const messagesBoundaryDate = participant.lastDeletedAt;

            const conversation = await tx.conversation.findUnique({
                where: {
                    id: conversationId,
                },
                include: {
                    participants: {
                        include: {
                            user: {
                                omit: {
                                    password: true,
                                },
                            },
                        },
                    },
                    messages: {
                        ...(messagesBoundaryDate && {
                            where: {
                                createdAt: {
                                    gt: messagesBoundaryDate,
                                },
                            },
                        }),
                        include: {
                            attachments: true,
                            sender: {
                                omit: {
                                    password: true,
                                },
                            },
                        },
                        // Newest first.
                        orderBy: {
                            createdAt: "desc",
                        },
                        take: messagesPageSize + 1,
                    },
                },
            });

            if (!conversation) return null;

            const hasMoreMessages =
                conversation.messages.length > messagesPageSize;

            conversation.messages = hasMoreMessages
                ? conversation.messages.slice(0, messagesPageSize)
                : conversation.messages;

            const messagesNextCursor = hasMoreMessages
                ? conversation.messages[conversation.messages.length - 1].id
                : null;

            conversation.messages = conversation.messages.map((m) => {
                return m.deleted
                    ? {
                          ...m,
                          content: "Message deleted.",
                      }
                    : m;
            });

            return {
                conversation,
                messagesNextCursor,
            };
        });
    }

    async getUserConversationsPage(
        userId: number,
        titleOrUsername: string,
        filter: string,
        cursor: number | undefined,
    ): Promise<UserConversationsPage> {
        const rows = await this.prisma.conversation.findMany({
            where: {
                ...(filter === "groups" || filter === "private"
                    ? { isGroup: filter === "groups" }
                    : null),
                participants: {
                    some: {
                        userId,
                        listVisible: true,
                    },
                },
                ...(titleOrUsername && {
                    OR: [
                        {
                            title: {
                                contains: titleOrUsername,
                                mode: "insensitive",
                            },
                        },
                        {
                            participants: {
                                some: {
                                    user: {
                                        username: {
                                            contains: titleOrUsername,
                                            mode: "insensitive",
                                        },
                                    },
                                    NOT: {
                                        userId,
                                    },
                                },
                            },
                        },
                    ],
                }),
            },
            include: getUserConversationsPageInclude,
            take: conversationsPageSize + 1,
            ...(cursor !== undefined && {
                cursor: {
                    id: cursor,
                },
                skip: 1,
            }),
            orderBy: {
                ...(filter === "asc" || filter === "desc"
                    ? {
                          createdAt: filter,
                      }
                    : {
                          lastMessageAt: "desc",
                      }),
            },
        });

        const hasMoreConversations = rows.length > conversationsPageSize;
        const page = hasMoreConversations
            ? rows.slice(0, conversationsPageSize)
            : rows;

        // Replace the content of deleted messages.
        rows.forEach((c) => {
            c.messages = c.messages.map((m) => {
                return m.deleted ? { ...m, content: "Message deleted." } : m;
            });
        });

        return {
            conversations: page,
            nextCursor: hasMoreConversations
                ? page[conversationsPageSize - 1].id
                : null,
        };
    }

    async getUserConversationsCount(userId: number) {
        return await this.prisma.conversation.count({
            where: {
                participants: {
                    some: {
                        userId,
                    },
                },
            },
        });
    }

    async create(
        userAId: string | number,
        userBId: string | number,
        message: string,
        isGroup: boolean,
    ): Promise<ConversationType> {
        const conversation = await this.prisma.conversation.create({
            data: {
                isGroup,
                lastMessageAt: new Date(),
                ownerId: Number(userAId),
                participants: {
                    create: [
                        { userId: Number(userAId) },
                        { userId: Number(userBId) },
                    ],
                },
                messages: {
                    create: {
                        senderId: Number(userAId),
                        content: message,
                    },
                },
            },
        });

        return conversation;
    }

    async get(id: number | string): Promise<Prisma.ConversationGetPayload<{
        include: {
            participants: true;
        };
    }> | null> {
        return await this.prisma.conversation.findUnique({
            where: {
                id: Number(id),
            },
            include: {
                participants: true,
            },
        });
    }

    async getUserConversations(
        userId: number | string,
        search: string | null,
        take?: string | number,
    ): Promise<{
        conversations: GetUserConversations[];
        count: number;
    }> {
        const where: Prisma.ConversationWhereInput = {
            // Get all conversation in which the user is a part of.
            participants: {
                some: {
                    userId: Number(userId),
                    listVisible: true,
                },
            },
            // If the query contains a search query, filter by it.
            ...(search && {
                OR: [
                    {
                        title: {
                            contains: search,
                            mode: "insensitive",
                        },
                    },
                    {
                        participants: {
                            some: {
                                user: {
                                    username: {
                                        contains: search,
                                        mode: "insensitive",
                                    },
                                },
                                NOT: {
                                    userId: Number(userId),
                                },
                            },
                        },
                    },
                ],
            }),
        };

        const [conversations, count] = await this.prisma.$transaction([
            this.prisma.conversation.findMany({
                where,
                include: {
                    participants: {
                        include: {
                            user: {
                                omit: {
                                    password: true,
                                },
                            },
                        },
                    },
                    messages: {
                        take: 1,
                        orderBy: {
                            createdAt: "desc",
                        },
                        include: {
                            sender: {
                                omit: {
                                    password: true,
                                },
                            },
                        },
                    },
                },

                // If pagination is present in the query.
                ...(take && {
                    take: Number(take),
                }),
                orderBy: {
                    lastMessageAt: "desc",
                },
            }),

            // Get the amount of conversations from the query.
            this.prisma.conversation.count({
                where,
                ...(take && {
                    take: Number(take),
                }),
            }),
        ]);

        return {
            conversations,
            count,
        };
    }

    async getConversationBetweenParticipants(
        userAId: string | number,
        userBId: string | number,
    ): Promise<ConversationType | null> {
        return await this.prisma.conversation.findFirst({
            where: {
                isGroup: false,
                AND: [
                    {
                        participants: {
                            some: {
                                userId: Number(userAId),
                            },
                        },
                    },
                    {
                        participants: {
                            some: {
                                userId: Number(userBId),
                            },
                        },
                    },
                ],
            },
        });
    }

    async getConversationById(
        userId: number | string,
        conversationId: number | string,
        take: number = 2,
    ): Promise<GetConversationById> {
        return await this.prisma.$transaction(async (tx) => {
            const uId = Number(userId);
            const cId = Number(conversationId);

            // Get logged user as participant in the conversation.
            const participant = await tx.participant.findUnique({
                where: {
                    userId_conversationId: {
                        userId: uId,
                        conversationId: cId,
                    },
                },
                select: {
                    lastDeletedAt: true,
                },
            });

            // If the user is not a participant, return null.
            if (!participant) return null;

            // If the user left the conversation at some point, only retrieve conversation messages using a boundary date.
            // const boundaryDate = participant.lastDeletedAt || new Date(0);
            const boundaryDate = participant.lastDeletedAt;

            const conversation = await tx.conversation.findUnique({
                where: {
                    id: cId,
                },
                include: {
                    participants: {
                        include: {
                            user: {
                                omit: {
                                    password: true,
                                },
                            },
                        },
                    },
                    messages: {
                        ...(boundaryDate && {
                            where: {
                                createdAt: {
                                    gt: boundaryDate,
                                },
                            },
                        }),
                        include: {
                            attachments: true,
                            sender: {
                                omit: {
                                    password: true,
                                },
                            },
                        },
                        orderBy: {
                            createdAt: "desc",
                        },
                        take: take + 1,
                    },
                },
            });

            if (!conversation) {
                return null;
            }

            // Replace the content of deleted messages.
            conversation.messages = conversation.messages.map((m) =>
                m.deleted ? { ...m, content: "Message deleted." } : m,
            );

            const hasMoreMessages = conversation.messages.length > take;

            let nextCursor: number | null = null;

            if (hasMoreMessages) {
                const extraMessage = conversation.messages.pop();
                nextCursor = extraMessage ? Number(extraMessage.id) : null;
            }

            return {
                nextCursor,
                hasMoreMessages,
                conversation,
            };
        });
    }
}

export default new Conversation(prisma);
