import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient();

async function deleteConversations() {
    await prisma.conversation.deleteMany();
}

deleteConversations()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
