import type { GetParticipantByUserIdAndConversationId } from "./participant.types.ts";
import type { PrismaClient } from "../../generated/prisma/client";
import prisma from "./prisma";

class Participant {
    prisma: PrismaClient;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
    }

    async deleteParticipantFromConversation(
        userId: number,
        conversationId: number,
    ) {
        return await this.prisma.participant.delete({
            where: {
                userId_conversationId: {
                    userId,
                    conversationId,
                },
            },
        });
    }

    async setNewGroupOwner(
        conversationId: number,
        oldGroupOwnerId: number,
        newGroupOwnerId: number,
    ) {
        return await this.prisma.$transaction([
            this.prisma.participant.delete({
                where: {
                    userId_conversationId: {
                        conversationId,
                        userId: oldGroupOwnerId,
                    },
                },
            }),

            this.prisma.participant.update({
                where: {
                    userId_conversationId: {
                        conversationId,
                        userId: newGroupOwnerId,
                    },
                },
                data: {
                    role: "OWNER",
                },
            }),

            this.prisma.conversation.update({
                where: {
                    id: conversationId,
                    isGroup: true,
                },
                data: {
                    ownerId: newGroupOwnerId,
                },
            }),
        ]);
    }

    async findNewGroupOwner(conversationId: number, leavingUserId: number) {
        return (
            (await this.prisma.participant.findFirst({
                where: {
                    conversationId,
                    role: "ADMIN",
                    userId: {
                        not: leavingUserId,
                    },
                },
                orderBy: { joinedAt: "asc" },
            })) ??
            (await this.prisma.participant.findFirst({
                where: {
                    conversationId,
                    role: "USER",
                    userId: {
                        not: leavingUserId,
                    },
                },
                orderBy: {
                    joinedAt: "asc",
                },
            }))
        );
    }

    async getParticipantByUserIdAndConversationId(
        userId: string | number,
        conversationId: number | string,
    ): GetParticipantByUserIdAndConversationId {
        return await this.prisma.participant.findUnique({
            where: {
                userId_conversationId: {
                    userId: Number(userId),
                    conversationId: Number(conversationId),
                },
            },
        });
    }
}

export default new Participant(prisma);
