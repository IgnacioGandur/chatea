import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient();

export default async function seedFriends(
    friendsAmount: number,
    userAId: number,
) {
    if (!userAId) {
        throw new Error(
            "You need to provide a user A ID to create the friendships.",
        );
    }

    const users = await prisma.user.findMany();

    if (users.length < 2) {
        throw new Error("Create at least 2 users first.");
    }

    const userA = users.find((u) => u.id === userAId);

    if (!userA) {
        throw new Error(`User A with an ID of "${userAId}" was not found.`);
    }

    const usersWithoutUserA = users.filter((u) => u.id !== userA.id);

    // Delete all friends before seeding.
    await prisma.friendship.deleteMany({
        where: {
            OR: [{ userAId: userAId }, { userBId: userAId }],
        },
    });

    if (friendsAmount > usersWithoutUserA.length) {
        throw new Error(
            `The amount of friends should be less than the amount of users in the database minus the User A. Requested friends amount: ${friendsAmount}, Users in the database without User A: ${usersWithoutUserA.length}.`,
        );
    }

    for (let i = 0; i < friendsAmount; i++) {
        await prisma.friendship.create({
            data: {
                userAId: userA.id,
                userBId: usersWithoutUserA[i].id,
                status: "ACCEPTED",
            },
        });
    }

    console.log(`Seeded ${friendsAmount} accepted friendships for User A!`);
}

seedFriends(Number(process.argv[2]), Number(process.argv[3]))
    .catch(console.error)
    .finally(() => prisma.$disconnect());
