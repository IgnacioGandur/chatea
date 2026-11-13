import "dotenv/config";
import bcrypt from "bcryptjs";
import { faker } from "@faker-js/faker";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient();

async function main(
    conversationId: number,
    participantsAmount: number,
    excludeUserById: number,
) {
    const argumentsReceivedCount = process.argv.slice(1, -1).length;
    const argumentsExpectedCount = main.length;

    if (argumentsReceivedCount !== argumentsExpectedCount) {
        throw new Error(
            `Seed function expects ${argumentsExpectedCount} arguments. Received: ${argumentsReceivedCount} arguments.`,
        );
    }

    const conversationExists = await prisma.conversation.findUnique({
        where: {
            id: conversationId,
        },
    });

    if (!conversationExists) {
        throw new Error(
            `The conversation with an ID of ${conversationId} doesn't exist.`,
        );
    }

    await prisma.user.deleteMany({
        where: {
            id: {
                not: excludeUserById,
            },
        },
    });

    for (let i = 0; i < participantsAmount; i++) {
        const user = await prisma.user.create({
            data: {
                username: faker.internet.username(),
                password: await bcrypt.hash("bla", 10),
                firstName: faker.person.firstName(),
                lastName: faker.person.lastName(),
                profilePictureUrl: faker.image.avatar(),
            },
        });

        await prisma.participant.create({
            data: {
                conversationId,
                userId: user.id,
                role: "USER",
            },
        });
    }

    console.log(
        `Seeded ${participantsAmount} participants in conversation with ID: "${conversationId}"!`,
    );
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
