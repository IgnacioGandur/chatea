import { PrismaClient } from "../generated/prisma/client";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient();

async function main(groupsAmount: number) {
    if (Number.isNaN(groupsAmount)) {
        throw new Error("Groups amount should be a number.");
    }

    const users = await prisma.user.findMany({
        select: {
            id: true,
        },
    });

    if (users.length < 2) {
        throw new Error("Database needs at least 2 users to seed groups.");
    }

    await prisma.conversation.deleteMany({
        where: {
            isGroup: true,
        },
    });

    await prisma.conversation.deleteMany({
        where: {
            isGroup: true,
        },
    });

    for (let i = 0; i < groupsAmount; i++) {
        const groupOwner = faker.helpers.arrayElement(users);

        const participants = faker.helpers.arrayElements(
            users.filter((u) => u.id !== groupOwner.id),
        );

        await prisma.conversation.create({
            data: {
                title: faker.lorem.words({ min: 1, max: 5 }),
                profilePicture: faker.image.url(),
                description: faker.lorem.sentences({ min: 1, max: 4 }, " "),
                isGroup: true,
                ownerId: groupOwner.id,
                participants: {
                    createMany: {
                        data: [
                            {
                                userId: groupOwner.id,
                                role: "OWNER",
                            },
                            ...participants.map((p) => ({
                                userId: p.id,
                                role: "USER" as const,
                            })),
                        ],
                    },
                },
            },
        });
    }

    console.log("Groups seeded.");
}

main(Number(process.argv[2]))
    .catch(console.error)
    .finally(() => prisma.$disconnect());
