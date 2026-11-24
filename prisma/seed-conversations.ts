import { faker } from "@faker-js/faker";
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient();

async function main(userId: number, conversationsAmount: number) {
    if (
        !Number.isInteger(userId) ||
        !Number.isInteger(conversationsAmount) ||
        userId <= 0 ||
        conversationsAmount <= 0
    ) {
        throw new Error(`
            User ID and conversations amount should be positive integers. Received: User ID: "${userId}". Conversations amount: ${conversationsAmount}.
        `);
    }

    const args = process.argv.slice(2);

    if (args.length !== 2) {
        throw new Error(`
            This seed script need 2 arguments. First argument: User ID. Second argument: Conversations amount. Received ${args.length} arguments: "${args}".
      `);
    }

    const userExists = await prisma.user.findUnique({
        where: {
            id: userId,
        },
    });

    if (!userExists) {
        throw new Error(`User with ID: ${userId} doesn't exist.`);
    }

    const users = await prisma.user.findMany({
        where: {
            NOT: {
                id: userId,
            },
        },
    });

    if (conversationsAmount > users.length) {
        throw new Error(`
            The received conversations amount is greater than the amount of users in the database. Received: Conversations amount: "${conversationsAmount}". Users in the database: "${users.length}".
        `);
    }

    await prisma.conversation.deleteMany({
        where: {
            isGroup: false,
            participants: {
                some: {
                    userId: userId,
                },
            },
        },
    });

    for (let i = 0; i < conversationsAmount; i++) {
        await prisma.conversation.create({
            data: {
                isGroup: false,
                profilePicture: faker.image.avatar(),
                ownerId: userId,
                participants: {
                    createMany: {
                        data: [
                            {
                                userId: userId,
                                role: "USER",
                            },
                            {
                                userId: users[i].id,
                                role: "USER",
                            },
                        ],
                    },
                },
                messages: {
                    createMany: {
                        data: Array.from({ length: 50 }).map((_, index) => {
                            const senderId =
                                index % 2 === 0 ? userId : users[i].id;

                            return {
                                senderId,
                                content: faker.lorem.sentences(),
                            };
                        }),
                    },
                },
            },
        });
    }

    console.log("Conversations seeded.");
}

main(Number(process.argv[2]), Number(process.argv[3]))
    .catch((error) => {
        console.error(error instanceof Error ? error.message : error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
