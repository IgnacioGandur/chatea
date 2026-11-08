import "dotenv/config";
import { PrismaClient } from "~/../generated/prisma/client";

const prisma = new PrismaClient();

async function main(conversationId: number) {
    if (process.argv.slice(1, -1).length < 1) {
        throw new Error(`Provide the conversation ID.`);
    }

    if (typeof Number(process.argv[2]) !== "number") {
        throw new Error(`Conversation ID must be a number.`);
    }

    const conversation = await prisma.conversation.findUnique({
        where: {
            id: conversationId,
        },
    });

    if (!conversation) {
        throw new Error(
            `The conversation with an ID of "${conversationId}" doesn't exit. No messages were deleted.`,
        );
    }

    await prisma.message.deleteMany({
        where: {
            conversationId: conversation.id,
        },
    });

    console.log(
        `All messages deleted from conversation with an ID of: "${conversationId}".`,
    );
}

main(Number(process.argv[2]))
    .catch((error) => {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error("Something went wrong: ", error);
        }

        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
