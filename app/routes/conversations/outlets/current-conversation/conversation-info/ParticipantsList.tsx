import { useEffect, useState } from "react";
import useRootData from "~/hooks/useRootData";
import type conversationModel from "~/db/conversation.model";
import classes from "~/css/classes.module.css";
import styles from "./ParticipantsList.module.css";
import { useFetcher } from "react-router";

type CurrentConversation = NonNullable<
    Awaited<ReturnType<typeof conversationModel.getCurrentConversation>>
>;

type Participant = CurrentConversation["conversation"]["participants"][number];

interface ParticipantsListProps {
    participants: Participant[];
}

export default function ParticipantsList({
    participants,
}: ParticipantsListProps) {
    const rootData = useRootData();
    const loggedUser = rootData?.user;

    if (!loggedUser) return;

    const loggedUserAsParticipant = participants.find(
        (p) => p.userId === loggedUser.id,
    );

    if (!loggedUserAsParticipant) return;

    const owner = participants.find((p) => p.role === "OWNER");
    const admins = participants.filter((p) => p.role === "ADMIN");
    const regulars = participants.filter((p) => p.role === "USER");

    return (
        <section
            className={`
            ${styles.participantsList}
            `}
        >
            {owner && (
                <article className={styles.owner}>
                    <header>
                        <h3>Group owner</h3>
                    </header>
                    <SingleParticipant
                        loggedUserAsParticipant={loggedUserAsParticipant}
                        participant={owner}
                    />
                </article>
            )}
            {admins.length > 0 && (
                <article className={styles.admins}>
                    <header>
                        <h3>Group admins</h3>
                    </header>
                    <div className={styles.container}>
                        {admins.length === 0 ? (
                            <p>no admins</p>
                        ) : (
                            admins.map((a) => {
                                return (
                                    <SingleParticipant
                                        key={a.userId}
                                        loggedUserAsParticipant={
                                            loggedUserAsParticipant
                                        }
                                        participant={a}
                                    />
                                );
                            })
                        )}
                    </div>
                </article>
            )}
            <article className={styles.regularParticipants}>
                <header>
                    <h3>Other participants</h3>
                </header>
                <div className={styles.container}>
                    {regulars.length === 0 ? (
                        <p>no regulars</p>
                    ) : (
                        regulars.map((r) => {
                            return (
                                <SingleParticipant
                                    key={r.userId}
                                    loggedUserAsParticipant={
                                        loggedUserAsParticipant
                                    }
                                    participant={r}
                                />
                            );
                        })
                    )}
                </div>
            </article>
        </section>
    );
}

function SingleParticipant({
    participant,
    loggedUserAsParticipant,
}: {
    participant: Participant;
    loggedUserAsParticipant: Participant;
}) {
    const fetcher = useFetcher();
    const [showButtons, setShowButtons] = useState(false);

    function toggleShowButtons() {
        setShowButtons((prev) => !prev);
    }

    const ppfSrc = participant.user.profilePictureUrl;
    const name = `${participant.user.firstName} ${participant.user.lastName}`;
    const username = participant.user.username;
    const role = participant.role;
    const icon =
        participant.role === "OWNER"
            ? "crown"
            : participant.role === "ADMIN"
              ? "security"
              : null;

    const isLoggedUser = loggedUserAsParticipant.userId === participant.userId;
    const loggedUserRole = loggedUserAsParticipant.role;

    const buttons = isLoggedUser ? (
        <span className={styles.buttonsContainer}>You</span>
    ) : role === "OWNER" ? null : (
        <div className={styles.buttonsContainer}>
            <button
                className={`
                    ${classes.gridCenter}
                    ${styles.showButtonsButton}
                    `}
                onClick={toggleShowButtons}
            >
                <span className="material-symbols-rounded">more_horiz</span>
            </button>
            {showButtons && (
                <div
                    onMouseLeave={toggleShowButtons}
                    className={`
                    ${styles.participantOptions}
                    ${classes.flexColumn}
                    `}
                >
                    {loggedUserRole === "OWNER" ? (
                        <>
                            <fetcher.Form method="post">
                                <input
                                    type="hidden"
                                    name="participantId"
                                    value={participant.userId}
                                />
                                <button
                                    name="intent"
                                    value="remove-user"
                                    type="submit"
                                >
                                    <span
                                        className={`
                                        material-symbols-rounded
                                        ${styles.icon}
                                        `}
                                    >
                                        person_remove
                                    </span>
                                    <span className={styles.text}>
                                        Remove from group
                                    </span>
                                </button>
                            </fetcher.Form>
                            {role === "ADMIN" ? (
                                <fetcher.Form method="post">
                                    <input
                                        type="hidden"
                                        name="participantId"
                                        value={participant.userId}
                                    />
                                    <input
                                        type="hidden"
                                        name="role"
                                        value="USER"
                                    />
                                    <button
                                        type="submit"
                                        name="intent"
                                        value="update-participant-role"
                                    >
                                        <span
                                            className={`
                                        material-symbols-rounded
                                        ${styles.icon}
                                        `}
                                        >
                                            remove_moderator
                                        </span>
                                        <span className={styles.text}>
                                            Remove adminship
                                        </span>
                                    </button>
                                </fetcher.Form>
                            ) : role === "USER" ? (
                                <fetcher.Form method="post">
                                    <input
                                        type="hidden"
                                        name="role"
                                        value="ADMIN"
                                    />
                                    <input
                                        type="hidden"
                                        name="participantId"
                                        value={participant.userId}
                                    />
                                    <button
                                        type="submit"
                                        name="intent"
                                        value="update-participant-role"
                                    >
                                        <span
                                            className={`
                                        material-symbols-rounded
                                        ${styles.icon}
                                        `}
                                        >
                                            add_moderator
                                        </span>
                                        <span className={styles.text}>
                                            Make admin
                                        </span>
                                    </button>
                                </fetcher.Form>
                            ) : null}
                        </>
                    ) : loggedUserRole === "ADMIN" && role === "USER" ? (
                        <button>Remove from group</button>
                    ) : null}
                </div>
            )}
        </div>
    );

    return (
        <div className={styles.singleParticipant}>
            <div className={styles.ppfWrapper}>
                {icon && (
                    <span
                        title={role}
                        className={`
                        material-symbols-rounded
                        ${styles.icon}
                        ${classes.textWithMainColorsGradient}
                        `}
                    >
                        {icon}
                    </span>
                )}
                <img
                    src={ppfSrc}
                    alt={`${name} avatar`}
                    className={`
                    ${styles.ppf}
                    ${classes.pictureSmall}
                    ${classes.correctImage}
                    ${classes.profilePictureRound}
                    `}
                />
            </div>
            <h4 className={styles.name}>{name}</h4>
            <p className={styles.username}>@{username}</p>
            {buttons}
        </div>
    );
}
