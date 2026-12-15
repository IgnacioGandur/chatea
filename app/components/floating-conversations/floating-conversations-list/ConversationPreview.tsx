import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import classes from "~/css/classes.module.css";
import styles from "./FloatingConversationsList.module.css";
import SafeImage from "~/components/safe-image/SafeImage";

interface ConversationPreviewProps {
    isGroup: boolean;
    lastMessageSenderText: string | null;
    profilePictureUrl: string;
    name: string;
    lastMessageContent: string;
    date?: string | null;
    setCurrentConversation: () => void;
    loggedUserIsGroupOwner: boolean;
}

export default function ConversationPreview({
    isGroup,
    lastMessageSenderText,
    profilePictureUrl,
    name,
    lastMessageContent,
    date,
    setCurrentConversation,
    loggedUserIsGroupOwner,
}: ConversationPreviewProps) {
    return (
        <button
            onClick={() => setCurrentConversation()}
            className={styles.conversationPreview}
        >
            <div
                className={`
                ${styles.ppfWrapper}
                ${classes.gridCenter}
                `}
            >
                <SafeImage
                    src={profilePictureUrl}
                    alt={name}
                    className={[
                        styles.ppf,
                        classes.correctImage,
                        classes.profilePictureRound,
                        classes.pictureMedium,
                    ].join(" ")}
                />
                {isGroup ? (
                    <GoogleIcon
                        ariaLabel="Group conversation"
                        title="Group conversation"
                        icon="group"
                        className={`
                        ${classes.textWithMainColorsGradient}
                        ${styles.groupIcon}
                        ${styles.icon}
                        `}
                    />
                ) : null}
                {loggedUserIsGroupOwner ? (
                    <GoogleIcon
                        aria-label="Owned conversation"
                        title="Owned conversation"
                        className={`
                        ${styles.icon}
                        ${styles.ownerIcon}
                        ${classes.textWithMainColorsGradient}
                        `}
                        icon="crown"
                    />
                ) : null}
            </div>
            <div
                className={`
                ${styles.nameAndDate}
                ${classes.flexRowAlignEndJustifyBetween}
                `}
            >
                <h2
                    className={`
                    ${styles.name}
                    ${classes.ellipsisOnOverflowingText}
                    `}
                >
                    {name}
                </h2>
                {date && (
                    <span
                        className={`
                    ${styles.date}
                    ${classes.ellipsisOnOverflowingText}
                    `}
                    >
                        {date}
                    </span>
                )}
            </div>
            <div
                className={`
                ${styles.lastMessageWrapper}
                ${classes.flexRowAlignStartJustifySpaceBetween}
                `}
            >
                {lastMessageSenderText && (
                    <span
                        className={`
                        ${styles.lastMessageSenderText}
                        ${classes.ellipsisOnOverflowingText}
                        `}
                    >
                        {lastMessageSenderText}
                    </span>
                )}
                <p
                    className={`
                    ${styles.lastMessage}
                    ${classes.ellipsisOnOverflowingText}
                    `}
                >
                    {lastMessageContent}
                </p>
            </div>
        </button>
    );
}
