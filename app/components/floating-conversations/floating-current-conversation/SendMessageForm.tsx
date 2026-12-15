import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import classes from "~/css/classes.module.css";
import styles from "./FloatingCurrentConversation.module.css";
import { useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import type { MessageWithAttachmentsAndSenderOmitPassword } from "~/db/message.types";
import { getValidationErrors } from "~/utils/getValidationErrors";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";

interface SendMessageFormProps {
    onMessageSent: (
        newMessage: MessageWithAttachmentsAndSenderOmitPassword,
    ) => void;
    conversationId: number;
}

export default function SendMessageForm({
    onMessageSent,
    conversationId,
}: SendMessageFormProps) {
    const messageInputRef = useRef<HTMLInputElement | null>(null);

    const fetcher = useFetcher({
        key: "floating:send-message",
    });

    function sendMessage(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        fetcher.submit(formData, {
            method: "post",
            action: `/api/conversations/${conversationId}/messages`,
        });
    }

    // When the message gets confirmed, attach it to the messages array.
    useEffect(() => {
        if (!fetcher.data?.success) return;

        onMessageSent(fetcher.data.createdMessage);

        if (messageInputRef.current) {
            messageInputRef.current.value = "";
        }
    }, [fetcher.data]);
    // =================================================================

    const validationErrors = getValidationErrors(fetcher.data);

    return (
        <div className={styles.sendMessageFormWrapper}>
            {validationErrors && (
                <ValidationErrors
                    className={styles.validationErrors}
                    errors={validationErrors.errors}
                    title={validationErrors.message}
                />
            )}
            <fetcher.Form
                method="post"
                onSubmit={sendMessage}
                className={`
                    ${styles.sendMessageForm}
                    ${classes.flexRow}
                `}
            >
                <input
                    ref={messageInputRef}
                    className={`
                        ${styles.input}
                        ${classes.outline1}
                    `}
                    type="text"
                    name="message"
                    placeholder="Write your message..."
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
            </fetcher.Form>
        </div>
    );
}
