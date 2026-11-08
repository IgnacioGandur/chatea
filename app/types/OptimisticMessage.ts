import type { MessageWithAttachmentsAndSenderOmitPassword } from "~/db/message.types";

export type OptimisticMessage = Omit<
    MessageWithAttachmentsAndSenderOmitPassword,
    "id"
> & {
    id: string | number;
    temporaryId: string;
};
