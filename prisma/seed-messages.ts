import { faker } from "@faker-js/faker";
import "dotenv/config";
import { PrismaClient } from "~/../generated/prisma/client";

const prisma = new PrismaClient();

async function main(
    messagesAmount: number,
    conversationId: number,
    senderId: number,
) {
    const argsReceived = process.argv.slice(1, -1).length;
    const argsExpected = main.length;

    if (argsReceived !== argsExpected) {
        throw new Error(
            `Expects ${argsExpected} arguments. Received: ${argsReceived} received.`,
        );
    }

    const conversation = await prisma.conversation.findUnique({
        where: {
            id: conversationId,
        },
    });

    if (!conversation) {
        throw new Error(
            `The conversation with an ID of "${conversationId}" doesn't exit.`,
        );
    }

    const messagesSender = await prisma.user.findUnique({
        where: {
            id: senderId,
        },
    });

    const otherParticipant = await prisma.participant.findFirst({
        where: {
            conversationId,
            userId: {
                not: senderId,
            },
        },
    });

    if (!messagesSender) {
        throw new Error(`User with an ID of ${senderId} doesn't exist.`);
    }

    // Delete all previous messages from the conversation before seeding.
    await prisma.message.deleteMany({
        where: {
            conversationId,
        },
    });

    for (let i = 0; i < messagesAmount; i++) {
        await prisma.$transaction([
            prisma.message.create({
                data: {
                    conversationId,
                    senderId,
                    content: faker.lorem.paragraphs({ min: 3, max: 10 }),
                },
            }),
            prisma.conversation.update({
                where: {
                    id: conversationId,
                },
                data: {
                    lastMessageAt: new Date(),
                },
            }),
        ]);

        if (otherParticipant) {
            await prisma.$transaction([
                prisma.message.create({
                    data: {
                        conversationId,
                        senderId: otherParticipant.userId,
                        content: faker.lorem.paragraphs(2),
                    },
                }),
                prisma.conversation.update({
                    where: {
                        id: conversationId,
                    },
                    data: {
                        lastMessageAt: new Date(),
                    },
                }),
            ]);
        }
    }

    console.log("Messages seeded.");
}

main(Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]))
    .catch((error) => {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error(error);
        }

        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
