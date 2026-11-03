import bcrypt from "bcryptjs";
import "dotenv/config";
import { faker } from "@faker-js/faker";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient();

export async function seedUsers(usersAmount: number) {
    const password = await bcrypt.hash("bla", 10);

    for (let i = 0; i < usersAmount; i++) {
        await prisma.user.create({
            data: {
                username: faker.internet.username(),
                firstName: faker.person.firstName(),
                lastName: faker.person.lastName(),
                password,
                profilePictureUrl: faker.image.avatar(),
            },
        });
    }

    console.log(`Seeded ${usersAmount} users.`);
}

seedUsers(Number(process.argv[2]) ?? 50)
    .catch(console.error)
    .finally(() => prisma.$disconnect());
