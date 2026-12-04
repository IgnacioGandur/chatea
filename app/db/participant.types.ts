import conversationModel from "./conversation.model";
import type { Prisma, Participant } from "~/../generated/prisma/client";

export type ParticipantWithUserOmitPassword = Prisma.ParticipantGetPayload<{
    include: {
        user: {
            omit: {
                password: true;
            };
        };
    };
}>;

export type GetParticipantByUserIdAndConversationId =
    Promise<Participant | null>;

export type ParticipantInCurrentConversation = NonNullable<
    Awaited<ReturnType<typeof conversationModel.getCurrentConversation>>
>["conversation"]["participants"][number];
