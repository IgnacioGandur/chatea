import MessageSender from "./MessageSender";
import type { action as CurrentConversationAction } from "~/routes/conversations/outlets/current-conversation/CurrentConversation";
import { formatMessageDate } from "./utils/formatMessageDate";
import type { loader as LoadMoreMessagesLoader } from "~/routes/api.conversations.$id.messages/route";
import type { ParticipantWithUserOmitPassword } from "~/db/participant.types";
import type { MessageWithAttachmentsAndSenderOmitPassword } from "~/db/message.types";
import type { OptimisticMessage } from "~/types/OptimisticMessage";
import styles from "./ConversationMessages.module.css";
import currentConversationStyles from "../CurrentConversation.module.css";
import { useFetcher, useParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import classes from "~/css/classes.module.css";
import { format, isSameDay } from "date-fns";
import type { MaterialSymbols } from "material-design-icons-literal-types";
import Popover from "~/components/popover/Popover";
import toast from "react-hot-toast";
import ImageAttachmentViewer from "./image-attachment-viewer/ImageAttachmentViewer";
import useRootData from "~/hooks/useRootData";
import SendMessageForm from "./CurrentConversationSendMessageForm";
import EmptyMessages from "./EmptyMessages";
import FileAttachment from "./FileAttachment";
import DeleteMessageButton from "./DeleteMessageButton";
import MessageReadTick from "./MessageReadTick";

export type StateMessage =
    | MessageWithAttachmentsAndSenderOmitPassword
    | OptimisticMessage;

interface ConversationMessagesProps {
    initialMessagesData: {
        messages: MessageWithAttachmentsAndSenderOmitPassword[];
        nextCursor: number | null;
    };
    conversationParticipants: ParticipantWithUserOmitPassword[];
    conversationIsGroup: boolean;
}

export default function ConversationMessages({
    initialMessagesData,
    conversationParticipants,
    conversationIsGroup,
}: ConversationMessagesProps) {
    const { id } = useParams();
    const rootData = useRootData();

    const user = rootData?.user;

    if (!user) return;

    const deleteMessageFetcher = useFetcher<typeof CurrentConversationAction>();
    const loadMoreMessagesFetcher = useFetcher<typeof LoadMoreMessagesLoader>();

    const loggedUserRoleInConversation = conversationParticipants.find(
        (p) => p.userId === user!.id,
    )!.role;

    const [nextCursor, setNextCursor] = useState<number | null>(
        initialMessagesData.nextCursor,
    );
    const [messages, setMessages] = useState<StateMessage[]>(
        initialMessagesData.messages,
    );
    const [optimisticMessages, setOptimisticMessages] = useState<
        OptimisticMessage[]
    >([]);

    // Scroll the messages container to the bottom when the user sends a new message and when the conversation loads.
    const scrollToBottomAnchor = useRef<HTMLDivElement | null>(null);

    function scrollAnchorToBottom() {
        if (scrollToBottomAnchor && scrollToBottomAnchor.current) {
            scrollToBottomAnchor.current.scrollIntoView({ behavior: "smooth" });
        }
    }

    useEffect(() => {
        scrollAnchorToBottom();
    }, [id]);
    // =====================================

    // Implement optimistic messages.
    function onOptimisticMessage(optimisticMessage: OptimisticMessage) {
        setOptimisticMessages((prev) => [...prev, optimisticMessage]);
        scrollAnchorToBottom();
    }

    // When the message is successfully created, append it to the array of messages.
    function onMessageConfirmed(
        confirmedMessage: StateMessage,
        optimisticTemporaryId: string,
    ) {
        setMessages((prev) => {
            const array = [confirmedMessage, ...prev];
            const map = new Map<number, StateMessage>();
            array.forEach((m) => {
                map.set(Number(m.id), m);
            });
            return [...map.values()];
        });

        setOptimisticMessages((prev) => {
            const updated = prev.filter(
                (m) => m.temporaryId !== optimisticTemporaryId,
            );

            return updated;
        });
    }

    // If the message fails, remove it from the array.
    function onMessageFailed(temporaryId: string) {
        setOptimisticMessages((prev) =>
            prev.filter((m) => m.temporaryId !== temporaryId),
        );
    }
    // =====================================

    // Handle the loading of older messages.
    const isLoadingMoreMessages = loadMoreMessagesFetcher.state === "loading";

    function loadMoreMessages() {
        const params = new URLSearchParams({ cursor: String(nextCursor) });
        const url = `/api/conversations/${id}/messages?${params}`;
        loadMoreMessagesFetcher.load(url);
    }

    // Attach the older messages when they arrive.
    useEffect(() => {
        if (loadMoreMessagesFetcher.data) {
            const moreMessages = loadMoreMessagesFetcher.data.messages;
            const nextCursor = loadMoreMessagesFetcher.data.nextCursor;

            setNextCursor(nextCursor);

            setMessages((prev) => {
                const array = [...prev, ...[...moreMessages].reverse()];
                const map = new Map<number, StateMessage>();
                array.forEach((m) => map.set(Number(m.id), m));
                return [...map.values()];
            });
        }
    }, [loadMoreMessagesFetcher.data]);

    // =====================================

    // Handle message deletion.
    function handleMessageDelete(messageId: string | number) {
        setMessages((prev) =>
            prev.map((m) =>
                Number(messageId) === m.id ? { ...m, deleted: true } : m,
            ),
        );
    }

    // Rollback if the deletion failed...
    useEffect(() => {
        if (deleteMessageFetcher && deleteMessageFetcher.data) {
            if (!deleteMessageFetcher.data.success) {
                const { messageId } = deleteMessageFetcher.data;

                setMessages((prev) =>
                    prev.map((m) =>
                        Number(messageId) === m.id
                            ? { ...m, deleted: false }
                            : m,
                    ),
                );

                toast.error(deleteMessageFetcher.data.message!, {
                    id: "message-deletion-failed",
                });

                return () => toast.dismiss("message-deletion-failed");
            }
        }
    }, [deleteMessageFetcher.data]);
    // =====================================

    const displayedMessages: StateMessage[] = [
        ...[...messages].reverse(),
        ...optimisticMessages,
    ].map((m) =>
        m.deleted ? { ...m, content: "Message deleted.", deleted: true } : m,
    );

    // HTML
    const sendMessageFormHtml = (
        <SendMessageForm
            onMessageConfirmed={onMessageConfirmed}
            onMessageFailed={onMessageFailed}
            onOptimisticMessage={onOptimisticMessage}
        />
    );
    // ====

    if (displayedMessages.length === 0) {
        return <EmptyMessages>{sendMessageFormHtml}</EmptyMessages>;
    }

    return (
        <>
            <ul
                className={`
                ${styles.messages}
                ${classes.flexColumn}
                ${currentConversationStyles.messages}
                `}
            >
                {nextCursor !== null && !isLoadingMoreMessages && (
                    <button onClick={loadMoreMessages}>Load more</button>
                )}
                {displayedMessages.map((m, i) => {
                    const dayDateFormat = formatMessageDate(m.createdAt);

                    const previousMessage =
                        i > 0 ? displayedMessages[i - 1] : null;

                    const nextMessage =
                        i < displayedMessages.length - 1
                            ? displayedMessages[i + 1]
                            : null;

                    // Attachment values
                    const hasAttachments = m.attachments?.length > 0;

                    const attachmentUrl = hasAttachments
                        ? m.attachments[0].fileUrl
                        : "";
                    const attachmentFilename = hasAttachments
                        ? m.attachments[0].fileName
                        : "";
                    const attachmentFiletype = hasAttachments
                        ? m.attachments[0].fileType
                        : "";
                    const attachmentIsImage =
                        hasAttachments &&
                        m.attachments[0].fileType.includes("image");

                    const showAttachment = hasAttachments && !m.deleted;

                    // Sender values
                    const senderProfilePicture = m.sender.profilePictureUrl;
                    const loggedUserIsSender = m.senderId === user?.id;
                    const senderName = loggedUserIsSender
                        ? "You"
                        : `${m.sender.firstName} ${m.sender.lastName}`;

                    const messageSenderRoleInConversation =
                        conversationParticipants.find(
                            (p) => p.userId === m.senderId,
                        )!.role;

                    // NOTE: Delete button display conditions:
                    // 1. The logged user is the message owner.
                    // 2. The conversation is a group conversation and
                    // the logged user is the group owner.
                    // 3. The conversation is a group conversation, the
                    // logged user is an administrator in the group and
                    // the message was sent by an user with a role of
                    // 'USER'.

                    const showDeleteButton = m.deleted
                        ? null
                        : loggedUserIsSender ||
                          loggedUserRoleInConversation === "OWNER" ||
                          (loggedUserRoleInConversation === "ADMIN" &&
                              messageSenderRoleInConversation === "USER");

                    // NOTE: Date display conditions:
                    // 1. Display the day the message was sent in the
                    // format: "January 01, 2001 - Monday".
                    // 2. Show the date only when there's a >= 24
                    // hours gap between the current message and the
                    // previous message.
                    // 3. Show the hour of the message in the format:
                    // '23:59' at the bottom of the message bubble on
                    // every message.

                    // const hoursSincePreviousMessages = previousMessage
                    //     ? Math.abs(
                    //           differenceInHours(
                    //               m.createdAt,
                    //               previousMessage.createdAt,
                    //           ),
                    //       )
                    //     : 0;

                    // const showDayDate =
                    //     !previousMessage ||
                    //     hoursSincePreviousMessages >= 24;

                    const showDayDate =
                        !previousMessage ||
                        !isSameDay(
                            new Date(m.createdAt),
                            new Date(previousMessage.createdAt),
                        );

                    // NOTE: Sender display conditions:
                    // 1. Display the message sender in the current
                    // message only when the next message is not from
                    // the same user

                    const nextMessageIsFromSameuser =
                        m.senderId === nextMessage?.senderId;

                    const showSender = !nextMessageIsFromSameuser;

                    // NOTE: Display a role icon next to the sender's name if the conversation is a group, the sender is a group owner/admin and the sender is NOT the logged user.

                    const showRoleIconInSender =
                        !loggedUserIsSender &&
                        messageSenderRoleInConversation !== "USER" &&
                        conversationIsGroup;

                    const roleIcon: MaterialSymbols =
                        messageSenderRoleInConversation === "OWNER"
                            ? "crown"
                            : "shield_person";

                    // NOTE: Attachments display conditions:
                    // 1. If the attachment filetype contains
                    // 'image/', display an 'img' tag, otherwise
                    // display an icon with the filename, when the user
                    // clicks the file icon the file should be
                    // downloaded.

                    // Show the read thick only on messages that from the logged
                    // user and when the conversation is private and the message
                    // is not deleted

                    const showMessageReadTick =
                        !m.deleted &&
                        !conversationIsGroup &&
                        loggedUserIsSender;

                    return (
                        <li
                            key={m.id}
                            className={`
                            ${styles.message}
                            ${m.deleted ? styles.deleted : ""}
                            ${!nextMessageIsFromSameuser ? styles.bottomMargin : ""}
                            ${loggedUserIsSender ? styles.loggedUserMessage : styles.userBMessage}
                            ${classes.flexColumn}
                            `}
                        >
                            {showDayDate ? (
                                <time className={styles.dayDate}>
                                    {dayDateFormat}
                                </time>
                            ) : null}
                            <div
                                className={`
                                ${styles.wrapper}
                                ${classes.flexRow}
                                `}
                            >
                                {showDeleteButton && (
                                    <DeleteMessageButton
                                        deleteMessageFetcher={
                                            deleteMessageFetcher
                                        }
                                        handleMessageDelete={() =>
                                            handleMessageDelete(m.id)
                                        }
                                        loggedUserIsSender={loggedUserIsSender}
                                        m={m}
                                    />
                                )}
                                <div
                                    className={`
                                    ${classes.flexColumn}
                                    ${styles.contentWrapper}
                                    `}
                                >
                                    {showAttachment &&
                                        (attachmentIsImage ? (
                                            <ImageAttachmentViewer
                                                imageClassName={
                                                    styles.imageAttachment
                                                }
                                                src={attachmentUrl}
                                                alt={attachmentFilename}
                                            />
                                        ) : (
                                            <FileAttachment
                                                filename={attachmentFilename}
                                                fileType={attachmentFiletype}
                                            />
                                        ))}
                                    <p className={styles.textContent}>
                                        {m.content}
                                    </p>
                                    {!m.deleted && (
                                        <div
                                            className={`
                                            ${styles.dateAndReadTick}
                                            ${classes.flexRowStartCenter}
                                            `}
                                        >
                                            <span className={styles.hourDate}>
                                                {format(m.createdAt, "HH:mm")}
                                            </span>
                                            {showMessageReadTick && (
                                                <MessageReadTick m={m} />
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div className={styles.padding}></div>
                            </div>
                            {showSender && (
                                <MessageSender
                                    profilePictureUrl={senderProfilePicture}
                                    name={senderName}
                                    roleIcon={roleIcon}
                                    showRoleIconInSender={showRoleIconInSender}
                                    role=""
                                />
                            )}
                        </li>
                    );
                })}
                <div
                    ref={scrollToBottomAnchor}
                    className={styles.scrollToBottomAnchor}
                ></div>
            </ul>
            {sendMessageFormHtml}
        </>
    );
}
