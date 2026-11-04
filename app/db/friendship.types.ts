import type { Prisma } from "~/../generated/prisma/client";
import type {
    createFriendshipInclude,
    getUserAcceptedFriendshipsInclude,
    includeUserA,
} from "./friendship.include";

export type FriendshipIncludeBothUsersOmitPasswords =
    Prisma.FriendshipGetPayload<{
        include: {
            userA: {
                omit: {
                    password: true;
                };
            };
            userB: {
                omit: {
                    password: true;
                };
            };
        };
    }>;

export type FriendshipPage = {
    friendships: FriendshipIncludeBothUsersOmitPasswords[];
    nextCursor: number | null;
};

export type FriendshipIncludeUserA = Prisma.FriendshipGetPayload<{
    include: typeof createFriendshipInclude;
}>;

export type FriendshipIncludeBothUsers = Prisma.FriendshipGetPayload<{
    include: typeof getUserAcceptedFriendshipsInclude;
}>;

export type FriendshipWithUserA = Prisma.FriendshipGetPayload<{
    include: typeof includeUserA;
}>;
