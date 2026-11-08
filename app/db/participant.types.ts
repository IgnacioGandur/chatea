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
