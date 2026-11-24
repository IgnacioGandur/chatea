import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import InputTypeFile from "~/components/input-type-file/InputTypeFile";
import getErrorMessage from "~/utils/getErrorMessage";
import currentConversationStyles from "../CurrentConversation.module.css";
import classes from "~/css/classes.module.css";
import { toast } from "react-hot-toast";
import { v4 as uuid } from "uuid";
import type { action as sendMessageAction } from "~/routes/api.conversations.$id.messages/route";
import { useParams, useRevalidator } from "react-router";
import type { OptimisticMessage } from "~/types/OptimisticMessage";
import type { MessageWithAttachmentsAndSenderOmitPassword } from "~/db/message.types";
import styles from "./ConversationMessages.module.css";
import useRootData from "~/hooks/useRootData";

type SendMessageActionResponse = Awaited<ReturnType<typeof sendMessageAction>>;

interface SendMessageFormProps {
    onOptimisticMessage: (optimisticMessage: OptimisticMessage) => void;
    onMessageConfirmed: (
        confirmedMessage: MessageWithAttachmentsAndSenderOmitPassword,
        optimisticTemporaryId: string,
    ) => void;
    onMessageFailed: (temporaryId: string) => void;
}

export default function SendMessageForm({
    onOptimisticMessage,
    onMessageConfirmed,
    onMessageFailed,
}: SendMessageFormProps) {
    const { id } = useParams();
    const rootData = useRootData();
    const user = rootData?.user;
    if (!user) return;
    const revalidator = useRevalidator();

    async function sendMessage(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        const formFields = new FormData(form);
        const temporaryId = uuid();

        formFields.set("temporaryId", temporaryId);

        // Create the optimistic message
        const formValues = Object.fromEntries(formFields) as {
            file: File;
            intent: "send-message";
            message: string;
        };

        const { message: content, file } = formValues;

        if (!content && file.size === 0) {
            return;
        }

        const optimisticMessage: OptimisticMessage = {
            id: `optimistic-${temporaryId}`,
            temporaryId,
            content,
            conversationId: Number(id),
            createdAt: new Date(),
            updatedAt: new Date(),
            deleted: false,
            isRead: false,
            senderId: user!.id,
            attachments:
                file && file.size > 0
                    ? [
                          {
                              id: 0,
                              messageId: 0,
                              fileName: file.name,
                              fileType: file.type,
                              fileUrl: URL.createObjectURL(file),
                              uploadedAt: new Date(),
                          },
                      ]
                    : [],
            sender: {
                firstName: user!.firstName,
                lastName: user!.lastName,
                id: user!.id,
                username: user!.username,
                joinedOn: user!.joinedOn,
                lastActive: user!.lastActive,
                profilePictureUrl: user!.profilePictureUrl,
            },
        };

        onOptimisticMessage(optimisticMessage);

        form.reset();

        try {
            const response = await fetch(`/api/conversations/${id}/messages`, {
                method: "post",
                body: formFields,
            });

            if (!response) throw new Error("HTTP error");

            const data: SendMessageActionResponse = await response.json();

            if (!data.success) {
                const event = new CustomEvent("chat:send-message", {
                    detail: data,
                });

                onMessageFailed(data.temporaryId);
                window.dispatchEvent(event);
                return;
            }

            if (data.success) {
                onMessageConfirmed(data.createdMessage!, temporaryId);

                // NOTE: Reload the page when the message is confirmed to sync the conversations sidebar latest message.
                revalidator.revalidate();

                // Clean errors of previously failed messages (if they exist).
                const event = new CustomEvent("chat:send-message", {
                    detail: null,
                });

                window.dispatchEvent(event);
                return;
            }
        } catch (e: unknown) {
            toast.error(getErrorMessage(e));
            onMessageFailed(temporaryId);
        }
    }

    return (
        <form
            className={`
            ${styles.sendMessage}
            ${currentConversationStyles.sendMessageForm}
            ${classes.flexRow}
            `}
            method="post"
            onSubmit={sendMessage}
            encType="multipart/form-data"
        >
            <div
                className={`
                ${styles.wrapper}
                ${classes.flexRowAlignCenterJustifyBetween}
                `}
            >
                <input type="hidden" name="intent" value="send-message" />
                <InputTypeFile className={styles.fileInput} />
                <input
                    className={`
                    ${styles.input}
                    ${classes.outline1}
                    `}
                    type="text"
                    name="message"
                    placeholder="Type your message..."
                    required
                />
                <button
                    className={`
                    ${styles.sendMessageButton}
                    ${classes.gridCenter}
                    ${classes.outline1}
                    `}
                    type="submit"
                >
                    <GoogleIcon icon="arrow_upward" className={styles.icon} />
                </button>
            </div>
        </form>
    );
}
