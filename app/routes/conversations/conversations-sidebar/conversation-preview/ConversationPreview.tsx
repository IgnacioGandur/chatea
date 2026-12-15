import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import type { GetUserConversations } from "~/db/conversation.types";
import styles from "./ConversationPreview.module.css";
import classes from "~/css/classes.module.css";
import { NavLink } from "react-router";
import { formatDistanceToNow } from "date-fns";
import avatar from "/images/avatar.png";
import useRootData from "~/hooks/useRootData";
import SafeImage from "~/components/safe-image/SafeImage";
// import LoggedUser from "~/components/navbar/logged-user/LoggedUser";

interface ConversationPreviewProps {
    conversation: GetUserConversations;
}

export default function ConversationPreview({
    conversation,
}: ConversationPreviewProps) {
    const rootData = useRootData();
    const user = rootData!.user;

    if (!user) return;

    const isGroup = conversation.isGroup;

    const userB = conversation.participants.find(
        (p) => p.userId !== user!.id,
    )?.user;

    const userBName = `${userB?.firstName} ${userB?.lastName}`;
    const title = isGroup ? conversation.title : userBName;
    const username = userB && userB.username;

    const ppf = isGroup
        ? conversation.profilePicture
        : userB?.profilePictureUrl;

    const lastMessage = conversation.messages[0];
    const lastMessageIsFromLoggedUser =
        lastMessage && lastMessage.senderId === user.id;
    const lastMessageSenderName =
        lastMessage &&
        `${lastMessage.sender.firstName} ${lastMessage.sender.lastName}`;

    const loggedUserIsGroupOwner = conversation.ownerId === user.id;

    return (
        <li className={styles.wrapper}>
            <NavLink
                to={`/conversations/${conversation.id}`}
                className={({ isActive }) => {
                    return `
                    ${classes.outline1}
                    ${styles.conversationPreview}
                    ${isGroup ? styles.group : styles.private}
                    ${isActive ? styles.active : ""}
                    `;
                }}
            >
                <div className={styles.ppfWrapper}>
                    <SafeImage
                        src={ppf ?? avatar}
                        alt={title ?? "Conversation avatar"}
                        className={[
                            styles.ppf,
                            classes.profilePictureRound,
                            classes.correctImage,
                            classes.pictureMedium,
                        ].join(" ")}
                    />
                    {isGroup && (
                        <GoogleIcon
                            title="Group conversation"
                            icon="group"
                            className={`
                            ${styles.icon}
                            ${styles.groupIcon}
                            ${classes.textWithMainColorsGradient}
                            `}
                        />
                    )}
                    {loggedUserIsGroupOwner && isGroup && (
                        <GoogleIcon
                            title="Group owned by you"
                            icon="crown"
                            className={`
                            ${styles.icon}
                            ${styles.ownerIcon}
                            ${classes.textWithMainColorsGradient}
                            `}
                        />
                    )}
                </div>
                <header
                    className={`
                    ${styles.header}
                    `}
                >
                    <p className={styles.title}>{title}</p>
                    {!isGroup && <p className={styles.username}>@{username}</p>}
                </header>
                <div
                    className={`
                    ${styles.lastMessage}
                    ${classes.flexRowStartCenter}
                    `}
                >
                    {lastMessage ? (
                        <div
                            className={`
                            ${styles.contentWrapper}
                            ${classes.flexRowStartCenter}
                            `}
                        >
                            {lastMessageIsFromLoggedUser || isGroup ? (
                                <span className={styles.sender}>
                                    {lastMessageIsFromLoggedUser
                                        ? "You"
                                        : lastMessageSenderName}
                                    {":"}
                                </span>
                            ) : null}
                            <p className={styles.messageContent}>
                                {lastMessage.content}
                            </p>
                        </div>
                    ) : (
                        <p className={styles.messageContent}>No messages.</p>
                    )}
                </div>
                <span className={styles.lastMessageAt}>
                    {formatDistanceToNow(conversation.lastMessageAt!, {
                        addSuffix: true,
                    })}
                </span>
            </NavLink>
        </li>
    );
}
