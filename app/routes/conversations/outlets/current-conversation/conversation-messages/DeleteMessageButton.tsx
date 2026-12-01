import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import type { FetcherWithComponents } from "react-router";
import type { StateMessage } from "./ConversationMessages";
import Popover from "~/components/popover/Popover";
import classes from "~/css/classes.module.css";
import styles from "./ConversationMessages.module.css";

interface DeleteMessageButtonProps {
    m: StateMessage;
    deleteMessageFetcher: FetcherWithComponents<any>;
    loggedUserIsSender: boolean;
    handleMessageDelete: () => void;
}

export default function DeleteMessageButton({
    m,
    deleteMessageFetcher,
    loggedUserIsSender,
    handleMessageDelete,
}: DeleteMessageButtonProps) {
    return (
        <Popover
            buttonContent={<GoogleIcon icon="close" className={styles.icon} />}
            altPopoverClass={styles.deleteMessageForm}
            anchorButtonClass={styles.showDeleteMessageFormButton}
            anchorButtonAriaLabel="Delete this message"
        >
            <deleteMessageFetcher.Form
                method="post"
                onSubmit={handleMessageDelete}
                className={`
                ${classes.flexColumn}
                ${styles.deleteMessageForm}
                `}
            >
                {loggedUserIsSender ? (
                    <input
                        type="hidden"
                        name="intent"
                        value="delete-own-message"
                    />
                ) : (
                    <>
                        <input
                            type="hidden"
                            name="intent"
                            value="delete-group-message"
                        />
                        <input
                            type="hidden"
                            name="senderId"
                            value={m.senderId}
                        />
                    </>
                )}
                <input type="hidden" name="messageId" value={m.id} />
                <h4>Delete this message?</h4>
                <div className={classes.separator}></div>
                <button
                    type="submit"
                    className={[
                        styles.deleteMessageButton,
                        classes.flexRowCenter,
                        classes.outline1,
                    ].join(" ")}
                >
                    Confirm
                </button>
            </deleteMessageFetcher.Form>
        </Popover>
    );
}
