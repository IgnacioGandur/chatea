import classes from "~/css/classes.module.css";
import type { action as SendMessageAction } from "~/actions/send-message";
import { useFetcher } from "react-router";
import styles from "./SendMessageForm.module.css";
import { useState } from "react";
import CustomInput from "~/components/custom-input/CustomInput";
import CustomLoader from "~/components/custom-loader/CustomLoader";
import { getValidationErrors } from "~/utils/getValidationErrors";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";

interface SendMessageFormProps {
    messageRecipientId: number;
}

export default function SendMessageForm({
    messageRecipientId,
}: SendMessageFormProps) {
    const fetcher = useFetcher<typeof SendMessageAction>();

    const [message, setMessage] = useState("");

    const validationErrors = getValidationErrors(fetcher);

    const isSubmitting = fetcher.state === "submitting";

    return isSubmitting ? (
        <CustomLoader message="Sending message, please wait..." />
    ) : (
        <fetcher.Form
            method="post"
            action="/send-message"
            className={styles.sendMessageForm}
        >
            {validationErrors ? (
                <ValidationErrors
                    title={validationErrors.message}
                    errors={validationErrors.errors}
                />
            ) : null}
            <input type="hidden" name="intent" value="send-message" />
            <div className={styles.inputsWrapper}>
                <input
                    type="hidden"
                    name="userBId"
                    value={messageRecipientId}
                />
                <CustomInput
                    type="text"
                    labelText={`Send a message!`}
                    id="message"
                    icon="comic_bubble"
                    placeholder={`Hi! Nice to meet you!`}
                    clarification="Be nice."
                    name="message"
                    value={message}
                    onChange={(e) => setMessage(e.currentTarget.value)}
                    required={false}
                />
                <button
                    type="submit"
                    className={`
                    ${styles.sendButton}
                    ${classes.outline1}
                    `}
                >
                    Send
                </button>
            </div>
        </fetcher.Form>
    );
}
