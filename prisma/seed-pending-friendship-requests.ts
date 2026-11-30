import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient();

async function main(userId: number, requestsAmount: number) {
    const receivedArguments = process.argv.slice(2);

    if (receivedArguments.length !== 2) {
        throw new Error(
            `This seed script needs 2 arguments. User ID: a positive integer. Requests amount: a positive integer. Received: ${receivedArguments.length} arguments.`,
        );
    }

    const firstArgument = Number(receivedArguments[0]);
    const secondArgument = Number(receivedArguments[1]);

    if (Number.isNaN(firstArgument) || Number.isNaN(secondArgument)) {
        throw new Error(
            "Arguments must be positive integers. Received non integer arguments",
        );
    }

    if (firstArgument < 0 || secondArgument < 0) {
        throw new Error(
            "Arguments must be positive integers. Received non positive integers.",
        );
    }

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
    });

    if (!user) {
        throw new Error("The target user doesn't exist.");
    }

    const users = await prisma.user.findMany({
        where: {
            id: {
                not: userId,
            },
        },
    });

    if (users.length < requestsAmount) {
        throw new Error(
            `There are not enough users in the database to create ${requestsAmount} friendship requests. Current users in the database ${users.length}.`,
        );
    }

    await prisma.friendship.deleteMany({
        where: {
            OR: [{ userAId: user.id }, { userBId: user.id }],
        },
    });

    for (let i = 0; i < requestsAmount; i++) {
        await prisma.friendship.create({
            data: {
                status: "PENDING",
                userBId: userId,
                userAId: users[i].id,
            },
        });
    }

    console.log(
        `Seeded ${requestsAmount} pending friendship requests for user with username: ${user.username}.`,
    );
}

main(Number(process.argv[2]), Number(process.argv[3]))
    .catch((error) => {
        if (error instanceof Error) {
            console.error(error.message);
        } else {
            console.error(error);
        }
    })
    .finally(() => prisma.$disconnect());
