import type {
    PrismaClient,
    Friendship as FriendshipType,
} from "../../generated/prisma/client";
import type {
    FriendshipIncludeBothUsers,
    FriendshipIncludeUserA,
    FriendshipPage,
    FriendshipWithUserA,
} from "./friendship.types";
import prisma from "./prisma";
import { friendsPageSize } from "./pageSizes";

class Friendship {
    prisma: PrismaClient;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
    }

    async getFriendshipStatusBetweenUsers(userAId: number, userBId: number) {
        return await this.prisma.friendship.findUnique({
            where: {
                userAId_userBId: {
                    userAId,
                    userBId,
                },
            },
        });
    }

    async countUserFriendships(loggedUserId: number) {
        return await this.prisma.friendship.count({
            where: {
                status: "ACCEPTED",
                OR: [
                    {
                        userAId: loggedUserId,
                    },
                    {
                        userBId: loggedUserId,
                    },
                ],
            },
        });
    }

    async getFriendshipsPage(
        loggedUserId: number,
        cursor: number | undefined,
        filter: string,
        username: string,
    ): Promise<FriendshipPage> {
        const friendships = await this.prisma.friendship.findMany({
            where: {
                status: "ACCEPTED",
                OR: [
                    {
                        userBId: loggedUserId,
                        userA: username
                            ? {
                                  username: {
                                      contains: username,
                                      mode: "insensitive",
                                  },
                              }
                            : undefined,
                    },
                    {
                        userAId: loggedUserId,
                        userB: username
                            ? {
                                  username: {
                                      contains: username,
                                      mode: "insensitive",
                                  },
                              }
                            : undefined,
                    },
                ],
            },
            take: friendsPageSize + 1,
            ...(cursor !== undefined && {
                cursor: {
                    id: cursor,
                },
                skip: 1,
            }),
            include: {
                userA: {
                    omit: {
                        password: true,
                    },
                },
                userB: {
                    omit: {
                        password: true,
                    },
                },
            },
            orderBy: {
                ...(filter === "asc" || filter === "desc"
                    ? {
                          createdAt: filter,
                      }
                    : {
                          id: "desc",
                      }),
            },
        });

        const hasMoreFriendships = friendships.length > friendsPageSize;
        const page = hasMoreFriendships
            ? friendships.slice(0, friendsPageSize)
            : friendships;

        return {
            friendships: page,
            nextCursor: hasMoreFriendships ? page[page.length - 1].id : null,
        };
    }

    async create(
        userAId: number | string,
        userBId: number | string,
    ): Promise<FriendshipIncludeUserA> {
        const friendship = await this.prisma.friendship.create({
            data: {
                userAId: Number(userAId),
                userBId: Number(userBId),
            },
            include: {
                userA: true,
            },
        });

        return friendship;
    }

    async getUserFriendships(userId: number | string) {
        const friendships = await this.prisma.friendship.findMany({
            where: {
                OR: [
                    {
                        userAId: Number(userId),
                    },
                    {
                        userBId: Number(userId),
                    },
                ],
            },
        });

        return friendships;
    }

    async cancelFriendshipRequest(friendshipId: number | string) {
        await this.prisma.friendship.delete({
            where: {
                id: Number(friendshipId),
            },
        });
    }

    async handleFriendshipRequest(
        response: "accept" | "reject",
        friendshipId?: number | string,
    ): Promise<string> {
        if (!response || !friendshipId) {
            console.error("Function call is missing argument.");
        }

        if (response === "accept") {
            await this.prisma.friendship.update({
                where: {
                    id: Number(friendshipId),
                },
                data: {
                    status: "ACCEPTED",
                },
            });

            return "Nice! You have a new friend!";
        } else {
            await this.prisma.friendship.delete({
                where: {
                    id: Number(friendshipId),
                },
            });

            return "Friendship request rejected.";
        }
    }

    async getFriendshipBetweenUserIds(
        userAId: number | string,
        userBId: number | string,
    ): Promise<FriendshipType | null> {
        return await this.prisma.friendship.findFirst({
            where: {
                OR: [
                    {
                        userAId: Number(userAId),
                        userBId: Number(userBId),
                    },
                    {
                        userAId: Number(userBId),
                        userBId: Number(userAId),
                    },
                ],
            },
        });
    }

    async getFriendshipById(
        friendshipId: number | string,
    ): Promise<FriendshipType | null> {
        return await this.prisma.friendship.findUnique({
            where: {
                id: Number(friendshipId),
            },
        });
    }

    async getUserAcceptedFriendships(
        userId: number | string,
    ): Promise<FriendshipIncludeBothUsers[]> {
        return await this.prisma.friendship.findMany({
            where: {
                status: "ACCEPTED",
                OR: [
                    {
                        userAId: Number(userId),
                    },
                    {
                        userBId: Number(userId),
                    },
                ],
            },
            include: {
                userA: true,
                userB: true,
            },
        });
    }

    async getPendingFriendshipRequestsForUser(userId: number | string) {
        return await this.prisma.friendship.findMany({
            where: {
                status: "PENDING",
                userBId: Number(userId),
            },
            include: {
                userA: {
                    omit: {
                        password: true,
                    },
                },
            },
        });
    }
}

export default new Friendship(prisma);
