import type { loader as LoadMoreMessages } from "~/routes/api.conversations.$id.messages/route";
import LoadMoreMessagesButton from "./LoadMoreMessagesButton";
import EmptyMessagesList from "./EmptyMessagesList";
import { isSameDay, isToday, isYesterday, format } from "date-fns";
import { BeatLoader } from "react-spinners";
import styles from "./FloatingCurrentConversation.module.css";
import classes from "~/css/classes.module.css";
import type { MessageWithAttachmentsAndSenderOmitPassword } from "~/db/message.types";
import { useState, useRef, useEffect } from "react";
import { useFetcher, NavLink } from "react-router";
import type { StateMessage } from "~/routes/conversations/outlets/current-conversation/conversation-messages/ConversationMessages";
import useRootData from "~/hooks/useRootData";

interface MessagesListProps {
    conversationId: number;
    messages: StateMessage[];
    nextCursor: number | null;
    onLoadMoreMessages: (
        olderMessages: MessageWithAttachmentsAndSenderOmitPassword[],
    ) => void;
}

export default function MessagesList({
    messages,
    nextCursor: initialNextCursor,
    conversationId,
    onLoadMoreMessages,
}: MessagesListProps) {
    const rootData = useRootData();
    const user = rootData?.user;

    const loadMoreMessagesFetcher = useFetcher<typeof LoadMoreMessages>({
        key: `floating:load-more-messages:${conversationId}`,
    });

    const [nextCursor, setNextCursor] = useState<number | null>(
        initialNextCursor,
    );

    // Load more messages.
    function loadMoreMessages() {
        const params = new URLSearchParams({ cursor: String(nextCursor) });

        loadMoreMessagesFetcher.load(
            `/api/conversations/${conversationId}/messages?${params}`,
        );
    }

    useEffect(() => {
        if (!loadMoreMessagesFetcher.data) return;

        if (loadMoreMessagesFetcher.data) {
            const { messages: olderMessages, nextCursor } =
                loadMoreMessagesFetcher.data;

            onLoadMoreMessages(olderMessages);
            setNextCursor(nextCursor);
        }
    }, [loadMoreMessagesFetcher.data]);
    // ===================

    // When a new message is confirmed, scroll the anchor into view.
    const messagesAnchorRef = useRef<HTMLLIElement | null>(null);

    const lastMessageId = messages[messages.length - 1]?.id;

    useEffect(() => {
        messagesAnchorRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [lastMessageId]);
    // ==============================================================

    const isLoadingMoreMessages = loadMoreMessagesFetcher.state === "loading";

    if (messages.length === 0) {
        return <EmptyMessagesList />;
    }

    return (
        <ul
            className={`
            ${styles.messages}
            ${classes.flexColumn}
            `}
        >
            {nextCursor !== null ? (
                isLoadingMoreMessages ? (
                    <li
                        className={`
                        ${styles.wrapper}
                        ${classes.flexRowCenter}
                        `}
                    >
                        <BeatLoader color="var(--color-main)" size={9} />
                    </li>
                ) : (
                    <LoadMoreMessagesButton
                        loadMoreMessages={loadMoreMessages}
                    />
                )
            ) : (
                <li className={styles.noMoreMessages}>
                    <p>You reached the first message.</p>
                </li>
            )}
            {messages.map((m, i, displayedMessages) => {
                const previousMessage = i > 0 ? displayedMessages[i - 1] : null;

                const nextMessage =
                    i < displayedMessages.length - 1
                        ? displayedMessages[i + 1]
                        : null;

                const nextMessageIsFromSameUser =
                    nextMessage?.senderId === m.senderId;

                const showDayDate =
                    !previousMessage ||
                    !isSameDay(m.createdAt, previousMessage.createdAt);

                const dayDateFormat = isYesterday(m.createdAt)
                    ? "Yesterday"
                    : isToday(m.createdAt)
                      ? "Today"
                      : format(m.createdAt, "MMMM dd, yyyy");

                const messageTime = format(m.createdAt, "hh:mm b");

                const isLoggedUserMessage = user!.id === m.senderId;

                const senderName = `${m.sender.firstName} ${m.sender.lastName}`;

                const hasAttachment = m.attachments.length > 0;
                const attachment = m.attachments[0];

                return (
                    <li
                        key={m.id}
                        className={`
                        ${m.deleted ? styles.deleted : ""}
                        ${styles.message}
                        ${classes.flexColumn}
                        ${isLoggedUserMessage ? styles.loggedUserMessage : ""}
                        ${!nextMessageIsFromSameUser ? styles.extraMarginAtBottom : ""}
                        `}
                    >
                        {showDayDate ? (
                            <p className={styles.dayDate}>{dayDateFormat}</p>
                        ) : null}
                        <div
                            className={`
                            ${isLoggedUserMessage ? styles.marginRight : styles.marginLeft}
                            ${styles.contentAndTimeWrapper}
                            ${classes.flexColumn}
                            `}
                        >
                            {hasAttachment && !m.deleted ? (
                                <img
                                    className={`
                                    ${styles.attachment}
                                    ${classes.correctImage}
                                    `}
                                    src={attachment.fileUrl}
                                    alt={attachment.fileName}
                                />
                            ) : null}
                            <p className={styles.content}>{m.content}</p>
                            {!m.deleted && (
                                <span className={styles.timeDate}>
                                    {messageTime}
                                </span>
                            )}
                        </div>
                        {nextMessageIsFromSameUser ? null : (
                            <NavLink
                                to={`/users/${m.sender.username}`}
                                title={`Go to ${senderName}'s profile`}
                                className={`
                                ${styles.ppfAndNameWrapper}
                                ${classes.flexRowStartCenter}
                                `}
                            >
                                <img
                                    src={m.sender.profilePictureUrl}
                                    alt={senderName}
                                    className={`
                                    ${styles.ppf}
                                    ${classes.profilePictureRound}
                                    ${classes.pictureSmall}
                                    ${classes.correctImage}
                                    `}
                                />
                                <h3
                                    className={`
                                    ${styles.senderName}
                                    ${classes.textSmallSecondary}
                                    `}
                                >
                                    {isLoggedUserMessage ? "You" : senderName}
                                </h3>
                            </NavLink>
                        )}
                    </li>
                );
            })}
            <li ref={messagesAnchorRef} className={styles.anchor}></li>
        </ul>
    );
}
