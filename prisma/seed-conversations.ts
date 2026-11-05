import { faker } from "@faker-js/faker";
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient();

async function main(participantId: number, conversationsAmount: number) {
    if (
        !Number.isInteger(participantId) ||
        !Number.isInteger(conversationsAmount) ||
        participantId <= 0 ||
        conversationsAmount <= 0
    ) {
        throw new Error(`
            Participant ID and conversations amount should be positive integers. Received: Participant ID: "${participantId}". Conversations amount: ${conversationsAmount}.
        `);
    }

    const args = process.argv.slice(2);

    if (args.length !== 2) {
        throw new Error(`
            This seed script need 2 arguments. First argument: Participant ID. Second argument: Conversations amount. Received ${args.length} arguments: "${args}".
      `);
    }

    const users = await prisma.user.findMany({
        where: {
            NOT: {
                id: participantId,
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
            NOT: {
                isGroup: true,
            },
            participants: {
                some: {
                    userId: participantId,
                },
            },
        },
    });

    for (let i = 0; i < conversationsAmount; i++) {
        await prisma.conversation.create({
            data: {
                isGroup: false,
                profilePicture: faker.image.avatar(),
                ownerId: participantId,
                participants: {
                    createMany: {
                        data: [
                            {
                                userId: participantId,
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
                                index % 2 === 0 ? participantId : users[i].id;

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
