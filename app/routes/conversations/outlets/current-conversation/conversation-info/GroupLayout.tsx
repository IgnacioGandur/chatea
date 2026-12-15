import { ParticipantsList } from "./ParticipantsList";
import { type ReactNode, useState } from "react";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import DialogBox from "~/components/dialog-box/DialogBox";
import { type FetcherWithComponents } from "react-router";
import type { GetCurrentConversation } from "~/db/conversation.types";
import useRootData from "~/hooks/useRootData";
import styles from "./ConversationInfo.module.css";
import classes from "~/css/classes.module.css";
import Popover from "~/components/popover/Popover";
import { useFetcherToast } from "~/hooks/useFetcherToast";

type Conversation = GetCurrentConversation["conversation"];

interface GroupLayoutProps {
    fetcher: FetcherWithComponents<any>;
    conversation: Conversation;
    children: ReactNode;
}

export default function GroupLayout({
    fetcher,
    conversation,
    children,
}: GroupLayoutProps) {
    const rootData = useRootData();
    const user = rootData?.user;

    const [isEditing, setIsEditing] = useState({
        title: false,
        description: false,
        profilePicture: false,
    });

    function toggleFieldEditing(
        field: "title" | "description" | "profilePicture",
    ) {
        setIsEditing((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    }

    if (!conversation) {
        throw new Error("Pass the conversation.");
    }

    if (!user) {
        throw new Error("This component works only with logged users.");
    }

    const title = conversation.title;
    const loggedUserIsGroupOwner = user.id === conversation.ownerId;

    const participants = conversation.participants.slice(0, 11);

    const setToastData = useFetcherToast(fetcher);

    function onSubmitToast() {
        setToastData({
            failMessage: "Group update failed.",
            loadingMessage: "Updating group...",
            toastId: "group-update",
        });

        setIsEditing({
            title: false,
            description: false,
            profilePicture: false,
        });
    }

    const currentIntent = fetcher.formData?.get("intent");
    const isUpdatingProfilePicture =
        currentIntent === "update-group" && fetcher.state === "submitting";

    return (
        <div className={[styles.groupLayout, classes.flexRow].join(" ")}>
            <div
                className={[
                    styles.ppfWrapper,
                    classes.gridCenter,
                    styles.ppf,
                ].join(" ")}
            >
                {isUpdatingProfilePicture ? (
                    <div
                        className={[
                            styles.ppf,
                            classes.profilePictureRound,
                            classes.suspenseBackgroundAnimation,
                        ].join(" ")}
                    ></div>
                ) : (
                    <img
                        className={[
                            styles.ppf,
                            classes.correctImage,
                            classes.profilePictureRound,
                        ].join(" ")}
                        src={conversation.profilePicture ?? ""}
                        alt={`${title} avatar`}
                    />
                )}
                <Popover
                    anchorButtonClass={[
                        styles.upload,
                        styles.positionButton,
                    ].join(" ")}
                    anchorButtonAriaLabel="Upload a new group profile picture"
                    buttonContent={
                        <GoogleIcon
                            icon="image_arrow_up"
                            className={styles.icon}
                        />
                    }
                >
                    <fetcher.Form
                        onSubmit={onSubmitToast}
                        className={[classes.flexColumn, styles.ppfForm].join(
                            " ",
                        )}
                        method="post"
                        encType="multipart/form-data"
                    >
                        <input
                            type="hidden"
                            name="intent"
                            value="update-group"
                        />
                        <label htmlFor="upload-ppf">
                            Upload a new group profile picture
                        </label>
                        <input
                            className={classes.outline1}
                            type="file"
                            name="profilePictureFile"
                            id="upload-ppf"
                            accept="image/*"
                            required
                        />
                        <button
                            className={[
                                styles.updateButton,
                                classes.flexRowCenter,
                                classes.outline1,
                            ].join(" ")}
                        >
                            Update
                        </button>
                    </fetcher.Form>
                </Popover>
                <Popover
                    anchorButtonClass={[styles.url, styles.positionButton].join(
                        " ",
                    )}
                    anchorButtonAriaLabel="Update profile picture URL"
                    buttonContent={
                        <GoogleIcon
                            icon="add_photo_alternate"
                            className={styles.icon}
                        />
                    }
                >
                    <fetcher.Form
                        onSubmit={onSubmitToast}
                        className={[classes.flexColumn, styles.ppfForm].join(
                            " ",
                        )}
                        method="post"
                    >
                        <input
                            type="hidden"
                            name="intent"
                            value="update-group"
                        />
                        <label htmlFor="ppf-url">
                            Update profile picture's URL
                        </label>
                        <input
                            className={classes.outline1}
                            type="url"
                            name="profilePictureUrl"
                            id="ppf-url"
                            placeholder="https://www.website.com/image.png"
                            required
                        />
                        <button
                            className={[
                                styles.updateButton,
                                classes.outline1,
                            ].join(" ")}
                            type="submit"
                        >
                            Update
                        </button>
                    </fetcher.Form>
                </Popover>
            </div>
            <div
                className={[
                    styles.titleAndDescription,
                    classes.flexColumn,
                ].join(" ")}
            >
                {isEditing.title ? (
                    <fetcher.Form
                        onSubmit={onSubmitToast}
                        method="post"
                        className={[
                            styles.title,
                            styles.editing,
                            classes.flexColumn,
                        ].join(" ")}
                    >
                        <input
                            type="hidden"
                            name="intent"
                            value="update-group"
                        />
                        <label htmlFor="title">Update title</label>
                        <div
                            className={[
                                styles.horizontalWrapper,
                                classes.flexRow,
                            ].join(" ")}
                        >
                            <input
                                className={classes.outline1}
                                type="text"
                                name="title"
                                id="title"
                                defaultValue={title ?? ""}
                                placeholder="New title here..."
                                minLength={3}
                                maxLength={30}
                                required
                            />
                            <button
                                className={classes.outline1}
                                type="button"
                                onClick={() => toggleFieldEditing("title")}
                            >
                                <GoogleIcon
                                    icon="close"
                                    className={styles.icon}
                                />
                                <span className={styles.text}>Cancel</span>
                            </button>
                            <button className={classes.outline1} type="submit">
                                <GoogleIcon
                                    icon="check"
                                    className={styles.icon}
                                />
                                <span className={styles.text}>Update</span>
                            </button>
                        </div>
                    </fetcher.Form>
                ) : (
                    <div
                        className={[
                            styles.title,
                            styles.editableField,
                            classes.flexColumn,
                        ].join(" ")}
                    >
                        <h3>Group title</h3>
                        <div
                            className={[
                                styles.wrapper,
                                classes.flexRowStartCenter,
                            ].join(" ")}
                        >
                            <p>{title}</p>
                            <button
                                className={[
                                    classes.flexRowCenter,
                                    styles.editFieldButton,
                                    classes.outline1,
                                ].join(" ")}
                                onClick={() => toggleFieldEditing("title")}
                            >
                                <GoogleIcon
                                    icon="edit"
                                    className={styles.icon}
                                />
                            </button>
                        </div>
                    </div>
                )}
                {isEditing.description ? (
                    <fetcher.Form
                        onSubmit={onSubmitToast}
                        method="post"
                        className={[
                            styles.editing,
                            styles.description,
                            classes.flexColumn,
                        ].join(" ")}
                    >
                        <input
                            type="hidden"
                            name="intent"
                            value="update-group"
                        />
                        <label htmlFor="update-description">
                            Update description
                        </label>
                        <div
                            className={[
                                styles.horizontalWrapper,
                                classes.flexRow,
                            ].join(" ")}
                        >
                            <input
                                className={classes.outline1}
                                type="text"
                                id="update-description"
                                name="description"
                                defaultValue={conversation.description ?? ""}
                                placeholder="New description here..."
                                minLength={10}
                                maxLength={100}
                                required
                            />
                            <button
                                className={classes.outline1}
                                type="button"
                                onClick={() =>
                                    toggleFieldEditing("description")
                                }
                            >
                                <GoogleIcon
                                    icon="close"
                                    className={styles.icon}
                                />
                                <span className={styles.text}>Cancel</span>
                            </button>
                            <button
                                className={[
                                    styles.updateButton,
                                    classes.flexRowCenter,
                                    classes.outline1,
                                ].join(" ")}
                                type="submit"
                            >
                                <GoogleIcon
                                    icon="check"
                                    className={styles.icon}
                                />
                                <span className={styles.text}>Update</span>
                            </button>
                        </div>
                    </fetcher.Form>
                ) : (
                    <div
                        className={[
                            styles.description,
                            styles.editableField,
                            classes.flexColumn,
                        ].join(" ")}
                    >
                        <h3>Group description</h3>
                        <div
                            className={[
                                styles.wrapper,
                                classes.flexRowStartCenter,
                            ].join(" ")}
                        >
                            <p>{conversation.description}</p>
                            <button
                                className={[
                                    classes.flexRowCenter,
                                    styles.editFieldButton,
                                    classes.outline1,
                                ].join(" ")}
                                onClick={() =>
                                    toggleFieldEditing("description")
                                }
                            >
                                <GoogleIcon
                                    icon="edit"
                                    className={styles.icon}
                                />
                            </button>
                        </div>
                    </div>
                )}
            </div>
            <div
                className={[
                    styles.participantsAndButtons,
                    classes.flexColumn,
                ].join(" ")}
            >
                <DialogBox
                    dialogClassName={styles.participantsDialog}
                    dialogBoxClassName={[
                        styles.participantsDialogBox,
                        classes.flexRow,
                    ].join(" ")}
                    openModalButtonTitle="Show participants List"
                    buttonClassName={classes.outline1}
                    buttonContent={
                        <section
                            className={[
                                styles.participants,
                                classes.flexColumn,
                            ].join(" ")}
                        >
                            <h3>Participants</h3>
                            <ul
                                className={[
                                    styles.participantsContainer,
                                    classes.flexRow,
                                ].join(" ")}
                            >
                                {participants.map((p) => {
                                    const name = `${p.user.firstName} ${p.user.lastName}`;

                                    return (
                                        <li
                                            key={p.userId}
                                            className={[
                                                styles.participant,
                                                classes.flexRowCenter,
                                            ].join("  ")}
                                        >
                                            <img
                                                src={p.user.profilePictureUrl}
                                                alt={`${name} avatar`}
                                                className={[
                                                    styles.ppf,
                                                    classes.profilePictureRound,
                                                    classes.correctImage,
                                                    classes.pictureSmall,
                                                ].join(" ")}
                                            />
                                        </li>
                                    );
                                })}
                                {true && (
                                    <li
                                        className={[
                                            styles.participant,
                                            styles.moreParticipants,
                                            classes.flexRowCenter,
                                        ].join(" ")}
                                    >
                                        <div
                                            className={[
                                                styles.ppf,
                                                classes.profilePictureRound,
                                                classes.correctImage,
                                                classes.pictureSmall,
                                                classes.flexRowCenter,
                                            ].join(" ")}
                                        >
                                            <span className={styles.count}>
                                                {participants.length}+
                                            </span>
                                        </div>
                                    </li>
                                )}
                            </ul>
                        </section>
                    }
                >
                    <h3 className={styles.participantsDialogTitle}>
                        Participants in "{title}" group (
                        {conversation.participants.length})
                    </h3>
                    <ParticipantsList participants={participants} />
                </DialogBox>
                <div
                    className={[
                        styles.buttons,
                        classes.flexRowStartCenter,
                    ].join(" ")}
                >
                    {loggedUserIsGroupOwner ? (
                        <DialogBox
                            dialogBoxClassName={styles.dialogBoxWrapper}
                            buttonClassName={[
                                styles.deleteGroupButton,
                                classes.flexRowStartCenter,
                                classes.outline1,
                                classes.roundDefaultButton,
                            ].join(" ")}
                            openModalButtonTitle="Confirm group deletion"
                            buttonContent={
                                <GoogleIcon
                                    icon="delete"
                                    className={styles.icon}
                                />
                            }
                        >
                            <fetcher.Form
                                method="post"
                                className={[
                                    styles.deleteGroupForm,
                                    classes.flexColumn,
                                ].join(" ")}
                            >
                                <h2>Delete group?</h2>
                                <p>
                                    If you delete this group, all messages are
                                    going to be lost.
                                </p>
                                <button
                                    name="intent"
                                    value="delete-group"
                                    type="submit"
                                    className={[
                                        classes.outline1,
                                        styles.confirmButton,
                                    ].join(" ")}
                                >
                                    Delete group
                                </button>
                            </fetcher.Form>
                        </DialogBox>
                    ) : null}
                    <DialogBox
                        dialogBoxClassName={styles.dialogBoxWrapper}
                        buttonClassName={[
                            styles.leaveGroupButton,
                            classes.flexRowStartCenter,
                            classes.outline1,
                            classes.roundDefaultButton,
                        ].join(" ")}
                        openModalButtonTitle="Confirm leave group"
                        buttonContent={
                            <GoogleIcon
                                icon="door_open"
                                className={styles.icon}
                            />
                        }
                    >
                        <fetcher.Form
                            method="post"
                            className={[
                                styles.leaveGroupForm,
                                classes.flexColumn,
                            ].join(" ")}
                        >
                            <h2>Leave group?</h2>
                            <p>
                                If this group has other users, ownership is
                                going to be transferred to one of them,
                                otherwise, the group and the messages in it are
                                going to be deleted.
                            </p>
                            <button
                                type="submit"
                                name="intent"
                                value="leave-group"
                                className={[
                                    classes.outline1,
                                    styles.confirmButton,
                                ].join(" ")}
                            >
                                Leave group
                            </button>
                        </fetcher.Form>
                    </DialogBox>
                    <Popover
                        anchorButtonClass={classes.roundDefaultButton}
                        buttonContent={
                            <GoogleIcon
                                icon="lightbulb"
                                className={styles.icon}
                            />
                        }
                        anchorButtonAriaLabel="Group stats"
                        anchorButtonTitle="Group stats"
                    >
                        {children}
                    </Popover>
                </div>
            </div>
        </div>
    );
}
