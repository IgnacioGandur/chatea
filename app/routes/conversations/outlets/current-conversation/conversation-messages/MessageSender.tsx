import type { MaterialSymbol } from "material-symbols";
import classes from "~/css/classes.module.css";
import styles from "./ConversationMessages.module.css";

interface MessageSenderProps {
    profilePictureUrl: string;
    name: string;
    roleIcon: MaterialSymbol;
    showRoleIconInSender: boolean;
    role: string;
}

export default function MessageSender({
    profilePictureUrl,
    name,
    role,
    showRoleIconInSender,
    roleIcon,
}: MessageSenderProps) {
    return (
        <div
            className={`
            ${styles.sender}
            ${classes.flexRowStartCenter}
            `}
        >
            <img
                className={`
                ${styles.profilePicture}
                ${classes.profilePictureRound}
                ${classes.correctImage}
                `}
                src={profilePictureUrl}
                alt={name}
            />
            <div
                className={`
                ${classes.flexRowStartCenter}
                ${styles.nameAndRoleIcon}
                `}
            >
                <h4 className={styles.name}>{name}</h4>
                {showRoleIconInSender ? (
                    <span
                        title={`Group ${role.toLowerCase()}`}
                        className={`
                        material-symbols-rounded
                        ${classes.iconWithGradientColors}
                        ${styles.roleIcon}
                        `}
                    >
                        {roleIcon}
                    </span>
                ) : null}
            </div>
        </div>
    );
}
