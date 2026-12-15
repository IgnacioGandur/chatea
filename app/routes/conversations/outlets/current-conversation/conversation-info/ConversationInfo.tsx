import type { action as currentConversationAction } from "~/routes/conversations/outlets/current-conversation/CurrentConversation";
import { useEffect } from "react";
import type { loader as apiFriendshipsLoader } from "~/routes/api.friendships/route";
import { useFetcher } from "react-router";
import { format } from "date-fns";
import type { GetCurrentConversation } from "~/db/conversation.types";
import styles from "./ConversationInfo.module.css";
import classes from "~/css/classes.module.css";
import PageHeader from "~/components/page-header/PageHeader";
import useRootData from "~/hooks/useRootData";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import GroupLayout from "./GroupLayout";
import { getValidationErrors } from "~/utils/getValidationErrors";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";

interface ConversationInfoProps {
    closeInfo: () => void;
    className?: string;
    conversation: NonNullable<GetCurrentConversation>["conversation"];
}

export default function ConversationInfo({
    closeInfo,
    className,
    conversation,
}: ConversationInfoProps) {
    const loadFetcher = useFetcher<typeof apiFriendshipsLoader>();
    const actionFetcher = useFetcher<typeof currentConversationAction>();
    const rootData = useRootData();
    const loggedUser = rootData?.user;

    if (!loggedUser) return;

    const isGroup = conversation.isGroup;
    const participants = conversation.participants;

    const userB =
        !isGroup && participants.find((p) => p.userId !== loggedUser.id)?.user;

    const userBName = userB && `${userB.firstName} ${userB.lastName}`;

    const title = isGroup ? conversation.title : userB && userBName;

    const ppfSrc = isGroup
        ? conversation.profilePicture
        : userB
          ? userB.profilePictureUrl
          : "";

    const username = !isGroup && userB && userB.username;

    const creationDate = format(conversation.createdAt, "dd/mm/yyyy");

    const messagesCount = conversation.messages.length;

    const loggedUserMessagesCount = conversation.messages.filter(
        (m) => m.senderId === loggedUser.id,
    ).length;

    const ppfHtml = (
        <img
            src={ppfSrc ?? ""}
            alt={`${isGroup ? "Group" : "User"} avatar`}
            className={[
                styles.ppf,
                classes.profilePictureRound,
                classes.pictureMedium,
                classes.correctImage,
            ].join(" ")}
        />
    );

    const titleHtml = <h3 className={styles.title}>{title}</h3>;

    const totalMessagesCountHtml = (
        <p className={styles.count}>{messagesCount} total messages</p>
    );

    const loggedUserMessagesCountHtml = (
        <p className={styles.count}>
            {loggedUserMessagesCount} messages from you
        </p>
    );

    const creationDateCountHtml = (
        <p className={styles.count}>Conversation started on {creationDate}</p>
    );

    const friendshipStatus = loadFetcher.data && loadFetcher.data.status;
    const isLoadingFriendshipStatus = loadFetcher.state === "loading";

    useEffect(() => {
        if (isGroup || !userB) return;

        const params = new URLSearchParams({
            userAId: String(loggedUser.id),
            userBId: String(userB.id),
        });

        loadFetcher.load(`/api/friendships?${params}`);
    }, [isGroup, userB]);

    const countsContainerHtml = (
        <div className={[styles.countsContainer, classes.flexColumn].join(" ")}>
            <h3>Conversation Details</h3>
            {totalMessagesCountHtml}
            {loggedUserMessagesCountHtml}
            {creationDateCountHtml}
        </div>
    );

    const validationErrors = getValidationErrors(actionFetcher.data);
    return (
        <section
            className={[styles.conversationInfo, className ?? ""].join(" ")}
        >
            <PageHeader
                className={[
                    styles.header,
                    classes.flexRowAlignCenterJustifyBetween,
                ].join(" ")}
                icon={isGroup ? "groups_3" : "domino_mask"}
                title={isGroup ? "Group Conversation" : "Private Conversation"}
            >
                <button
                    onClick={closeInfo}
                    className={[
                        styles.closeInfoButton,
                        classes.flexRowStartCenter,
                        classes.outline1,
                    ].join(" ")}
                >
                    <GoogleIcon className={styles.icon} icon="close" />
                    <span className={styles.text}>Close details</span>
                </button>
            </PageHeader>
            {validationErrors && (
                <ValidationErrors
                    errors={validationErrors.errors}
                    title={validationErrors.message}
                />
            )}
            {isGroup ? (
                <div className={[styles.wrapper, classes.flexRow].join(" ")}>
                    <GroupLayout
                        fetcher={actionFetcher}
                        conversation={conversation}
                    >
                        {countsContainerHtml}
                    </GroupLayout>
                </div>
            ) : (
                <div className={styles.privateLayout}>
                    {isLoadingFriendshipStatus ? (
                        <p className={styles.friendshipStatus}>Loading...</p>
                    ) : friendshipStatus === "ACCEPTED" ? (
                        <div
                            className={`
                            ${styles.friendshipStatus}
                            ${classes.flexRowStartCenter}
                            `}
                        >
                            <GoogleIcon
                                icon="handshake"
                                className={styles.icon}
                            />
                            <p className={styles.text}>Already friends</p>
                        </div>
                    ) : (
                        <p className={styles.friendshipStatus}>
                            Not your friend.
                        </p>
                    )}
                    {titleHtml}
                    {ppfHtml}
                    {username && <p className={styles.username}>@{username}</p>}
                    {countsContainerHtml}
                </div>
            )}
        </section>
    );
}
