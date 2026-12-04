import { GoogleIcon } from "~/components/google-icon/GoogleIcon";

// CSS
import styles from "./CurrentConversation.module.css";
import classes from "~/css/classes.module.css";

// Assets
import avatar from "/images/avatar.png";

// Validators
// import validateMessageInConversation from "~/validators/validateMessageInConversation";

// Db
// import messagesModel from "~/db/message.model";
import conversationsModel from "~/db/conversation.model";
import participantModel from "~/db/participant.model";

// Packages
import {
    Await,
    NavLink,
    redirect,
    useFetcher,
    data,
    replace,
} from "react-router";
import * as z from "zod";

// Components
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import CustomPageLoader from "~/components/custom-page-loader/CustomPageLoader";
import EmptySection from "~/components/empty-section/EmptySection";

// Types
import type { Route } from "./+types/CurrentConversation";

// Validators
import { getValidationErrors } from "~/utils/getValidationErrors";
import { Suspense, useEffect, useRef, useState } from "react";
import { validateGroupUpdate } from "~/validators/validateGroupUpdate";
import groupsModel from "~/db/groups.model";
import ConversationInfo from "./conversation-info/ConversationInfo";
import { validateGroupParticipantDeletion } from "~/validators/validateGroupParticipantDeletion";
import { validateGroupParticipantRoleUpdate } from "~/validators/validateGroupParticipantRoleUpdate";
import { deleteFolderFromSupabaseBucket } from "~/supabase/deleteBucketFolder";
import { supabaseAdmin } from "~/supabase/supabase.server";
import { validateConversationById } from "~/validators/validateConversationById";
// import { validateMessageAttachment } from "~/validators/validateMessageAttachment";
// import { uploadConversationAttachment } from "~/supabase/uploadConversationAttachment";
import messageModel from "~/db/message.model";
import { validateGroupMessageDeletion } from "~/validators/validateGroupMessageDeletion";
import { validateOwnMessageDeletion } from "~/validators/validateOwnMessageDeletion";
import { useFetcherToast } from "~/hooks/useFetcherToast";
import type { Message } from "../../../../../generated/prisma/client";
import ConversationMessages from "./conversation-messages/ConversationMessages";
import type { ValidationErrorsType } from "~/types/ValidationErrorsType";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import useRootData from "~/hooks/useRootData";
import validateGroupDeletion from "~/validators/validateGroupDeletion";
import validateParticipantLeavingGroup from "~/validators/validateParticipantLeavingGroup";
import conversationModel from "~/db/conversation.model";
import { RouteErrorBoundary } from "~/components/route-error-boundary/RouteErrorBoundary";

export async function loader({ request, params }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);
    const { id } = params;
    const cId = Number(id);
    const uId = Number(loggedUserId);

    // If requested ID is mal-formatted.
    const validateIdFormat = z.number().int().positive().safeParse(cId);

    if (!validateIdFormat.success) {
        throw data(
            {
                message: "Invalid conversation ID in the URL.",
                errors: validateIdFormat.error.issues,
            },
            { status: 400, statusText: "Bad Request" },
        );
    }

    // If the conversation doesn't exist.
    const validateIfConversationExists = await z
        .number()
        .superRefine(async (conversationId, ctx) => {
            const exists = await conversationModel.getById(conversationId);

            if (!exists) {
                ctx.addIssue({
                    code: "custom",
                    path: ["conversationId"],
                    message:
                        "The conversation you are looking for doesn't exist.",
                });
                return;
            }
        })
        .safeParseAsync(cId);

    if (!validateIfConversationExists.success) {
        throw data(
            {
                message: "The conversation doesn't exist.",
                errors: validateIfConversationExists.error.issues,
            },
            {
                status: 404,
                statusText: "Not Found",
            },
        );
    }

    // If logged user is  trying to acccess a conversation where he's not a
    // participant.
    const validateIfUserIsParticipant = await z
        .object({
            userId: z.number("User ID should be a number."),
            conversationId: z.number("Conversation ID should be a number."),
        })
        .superRefine(async (data, ctx) => {
            const participant =
                await participantModel.getParticipantByUserIdAndConversationId(
                    data.userId,
                    data.conversationId,
                );

            if (!participant) {
                ctx.addIssue({
                    code: "custom",
                    path: ["userId", "conversationId"],
                    message: "You are not a part of this conversation.",
                });
                return;
            }
        })
        .safeParseAsync({ userId: uId, conversationId: cId });

    if (!validateIfUserIsParticipant.success) {
        throw data(
            {
                message: "You are not a part of this conversation.",
                errors: validateIfUserIsParticipant.error.issues,
            },
            {
                status: 403,
                statusText: "Forbidden",
            },
        );
    }

    const conversationPromise = conversationsModel.getCurrentConversation(
        validateIfConversationExists.data,
        validateIfUserIsParticipant.data.userId,
    );

    return { conversationPromise };
}

const validIntents = [
    "send-message",
    "leave-group",
    "edit-group",
    "delete-group",
    "remove-user",
    "update-participant-role",
    "upload-profile-picture",
    "delete-group-message",
    "delete-own-message",
] as const;

type ValidIntent = (typeof validIntents)[number];

type FormValues = {
    intent: ValidIntent;
    message: string;
    conversationId: string;
    profilePictureUrl: string;
    title: string;
    description: string;
    participantId: string;
    role: "ADMIN" | "USER";
    file: File;
    messageId: string;
    senderId: string;
};

export async function action({ request, params }: Route.ActionArgs) {
    const { loggedUserId } = await getLoggedUserId(request);
    const { id: conversationId } = params;

    const cId = Number(conversationId);
    const uId = Number(loggedUserId);

    const validateConversation = await validateConversationById(cId, uId);

    if (!validateConversation.success) {
        return {
            success: false,
            message: "Conversation errors.",
            errors: validateConversation.error.issues,
        };
    }

    const formData = await request.formData();
    const values = Object.fromEntries(formData) as FormValues;

    const intentValidation = z
        .object({
            intent: z.enum(validIntents),
        })
        .safeParse({ intent: values.intent });

    if (!intentValidation.success) {
        return {
            success: false,
            message: "Invalid intent value.",
            errors: intentValidation.error.issues,
        };
    }

    switch (values.intent) {
        // // TODO: Remove this switch case because messages are being sent through the api endpoint: '/api/conversations/id/messages'.
        // case "send-message": {
        //     const file = formData.get("file") as File;
        //     const { message } = values;
        //
        //     const hasFile = file && file.size > 0 && file.name !== "";
        //
        //     const validateMessage = validateMessageInConversation({
        //         message,
        //     });
        //
        //     if (!validateMessage.success) {
        //         return {
        //             success: false,
        //             message: "Error while sending your message.",
        //             errors: validateMessage.error.issues,
        //         };
        //     }
        //
        //     if (hasFile) {
        //         const attachmentValidation =
        //             await validateMessageAttachment(file);
        //
        //         if (!attachmentValidation.success) {
        //             return {
        //                 success: false,
        //                 message: "Unable to send attachment.",
        //                 errors: attachmentValidation.error.issues,
        //             };
        //         }
        //
        //         try {
        //             const {
        //                 data: {
        //                     file: { filename },
        //                 },
        //             } = attachmentValidation;
        //
        //             const {
        //                 data: { conversationId: cId, loggedUserId: uId },
        //             } = validateConversation;
        //
        //             const supabaseFilename = `${cId}/${uId}-${Date.now()}-${filename}`;
        //
        //             const attachmentUrl = await uploadConversationAttachment(
        //                 "conversation_attachments",
        //                 supabaseFilename,
        //                 file,
        //             );
        //
        //             await messageModel.createWithAttachment(
        //                 validateConversation.data.conversationId,
        //                 validateMessage.data.message,
        //                 validateConversation.data.loggedUserId,
        //                 filename,
        //                 attachmentUrl,
        //                 file.type,
        //             );
        //
        //             return {
        //                 success: true,
        //             };
        //         } catch (error: any) {
        //             console.error(
        //                 "Supabase error. File upload failed: ",
        //                 error,
        //             );
        //             return {
        //                 success: false,
        //                 message: "We were unable to send your attachment.",
        //             };
        //         }
        //     }
        //
        //     await messagesModel.create(
        //         conversationId,
        //         values.message,
        //         loggedUserId,
        //     );
        //
        //     return {
        //         success: true,
        //     };
        // }

        case "edit-group": {
            const { profilePictureUrl, title, description } = values;

            if (!profilePictureUrl && !title && !description) {
                return {
                    success: false,
                    message: "Invalid field to update.",
                    errors: [
                        {
                            message:
                                "You should provide a profile picture, title or description field.",
                        },
                    ],
                };
            }

            const validation = profilePictureUrl
                ? await validateGroupUpdate.profilePicture(profilePictureUrl)
                : title
                  ? validateGroupUpdate.title(title)
                  : validateGroupUpdate.description(description);

            if (!validation.success) {
                return {
                    success: false,
                    message: "Group update failed.",
                    errors: validation.error.issues,
                };
            }

            const field = profilePictureUrl
                ? "profilePicture"
                : title
                  ? "title"
                  : "description";

            const value = profilePictureUrl || title || description;

            await groupsModel.updateGroup(Number(conversationId), field, value);

            return {
                success: true,
                message: "Group updated!",
            };
        }

        case "remove-user": {
            const { participantId } = values;
            const pId = Number(participantId);
            const cId = Number(conversationId);
            const luId = Number(loggedUserId);

            const validation = await validateGroupParticipantDeletion(
                pId,
                cId,
                luId,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Not able to remove participant.",
                    errors: validation.error.issues,
                };
            }

            await groupsModel.removeParticipantFromGroup(
                validation.data.participantId,
                validation.data.conversationId,
            );

            return {
                success: true,
                message: "Participant removed.",
            };
        }

        case "update-participant-role": {
            const { participantId, role } = values;
            const pId = Number(participantId);
            const cId = Number(conversationId);
            const luId = Number(loggedUserId);

            const validation = await validateGroupParticipantRoleUpdate(
                pId,
                cId,
                luId,
                role,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Unable to update participant's role.",
                    errors: validation.error.issues,
                };
            }

            await groupsModel.updateGroupParticipanRole(
                validation.data.conversationId,
                validation.data.participantId,
                validation.data.role,
            );

            return {
                success: true,
                message: "Participant role updated.",
            };
        }

        case "upload-profile-picture": {
            const errorMessage = "Profile picture update failed.";
            const file = formData.get("file") as File;

            const validation =
                await validateGroupUpdate.uploadProfilePicture(file);

            if (!validation.success) {
                return {
                    success: false,
                    message: "Profile picture update failed.",
                    errors: validation.error.issues,
                };
            }

            try {
                const folderPath = `${conversationId}`;
                await deleteFolderFromSupabaseBucket(
                    "group_profile_pictures",
                    folderPath,
                );
            } catch (error: any) {
                console.error(
                    "Error while trying to delete Supabase's group folder.",
                );
                return {
                    success: false,
                    message: errorMessage,
                };
            }

            const filePath = `${conversationId}/${Date.now()}-${validation.data.file.sanitizedName}`;

            const { data: uploadData, error: uploadError } =
                await supabaseAdmin.storage
                    .from("group_profile_pictures")
                    .upload(filePath, file);

            if (uploadError) {
                console.error(
                    "Error while uploading profile picture to Supabase's group_profile_pictures bucket.",
                );

                return {
                    success: false,
                    message: errorMessage,
                };
            }

            const { data } = supabaseAdmin.storage
                .from("group_profile_pictures")
                .getPublicUrl(uploadData.path);

            const cId = validateConversation.data.conversationId;

            await groupsModel.updateGroup(
                cId,
                "profilePicture",
                data.publicUrl,
            );

            return {
                success: true,
                message: "Profile picture updated!",
            };
        }

        case "delete-group-message": {
            const { messageId, senderId } = values;
            const sId = Number(senderId);
            const mId = Number(messageId);

            const validation = await validateGroupMessageDeletion(
                sId,
                cId,
                mId,
                uId,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Group message deletion failed:",
                    errors: validation.error.issues,
                };
            }

            await messageModel.deleteById(validation.data.messageId);

            return {
                success: true,
                message: "Message deleted!",
            };
        }

        case "delete-own-message": {
            const { messageId } = values;
            const mId = Number(messageId);
            const luId = Number(loggedUserId);

            const validation = await validateOwnMessageDeletion(mId, luId);

            if (!validation.success) {
                return {
                    success: false,
                    message: "Unable to delete your message:",
                    errors: validation.error.issues,
                    messageId: mId,
                };
            }

            await messageModel.deleteById(mId);

            return {
                success: true,
                message: "Message deleted!",
            };
        }

        case "delete-group": {
            const validation = await validateGroupDeletion(cId, uId);

            if (!validation.success) {
                return {
                    success: false,
                    message: "Group deletion failed: ",
                    errors: validation.error.issues,
                };
            }

            await groupsModel.deleteGroup(validation.data.conversationId);

            return replace(
                `/conversations?message=${"something random goes here".replaceAll(" ", "+")}`,
            );
            // return redirect("/conversations?m=group-deleted", {replace:true});
        }

        case "leave-group": {
            const validation = await validateParticipantLeavingGroup(cId, uId);

            if (!validation.success) {
                return {
                    success: false,
                    message: "Not able to leave group: ",
                    errors: validation.error.issues,
                };
            }

            //NOTE: When the user leaves the group, check if it's the group
            //owner, if so, chekc if there are other members in the group,
            //if so pass the ownership to the oldest group admin, if there
            //are no group admins, pass the ownership to the oldest group
            //member, if the owner is the only group participant, delete
            //the group entirely.

            const leavingParticipant =
                await participantModel.getParticipantByUserIdAndConversationId(
                    uId,
                    cId,
                );

            if (leavingParticipant?.role === "OWNER") {
                const newGroupOwner = await participantModel.findNewGroupOwner(
                    cId,
                    uId,
                );

                if (newGroupOwner) {
                    // delete the current group owner and assign a new group
                    // owner.
                    await participantModel.setNewGroupOwner(
                        cId,
                        uId,
                        newGroupOwner.userId,
                    );

                    return redirect(
                        `/conversations?m=${encodeURIComponent("exited group successfully!")}`,
                    );
                } else {
                    // delete the group.
                    await groupsModel.deleteGroup(cId);

                    return redirect(
                        `/conversations?m=${encodeURIComponent("exited group successfully!")}`,
                    );
                }
            } else {
                await participantModel.deleteParticipantFromConversation(
                    uId,
                    cId,
                );

                return redirect(
                    `/conversations?m=${encodeURIComponent("Exited group successfully!")}`,
                );
            }
        }

        default: {
            return {
                success: false,
                message: "Invalid intent.",
            };
        }
    }
}

export default function CurrentConversation({
    loaderData,
    params,
}: Route.ComponentProps) {
    const { id: conversationId } = params;
    const rootData = useRootData();
    const loggedUser = rootData!.user;

    const conversationPromise = loaderData?.conversationPromise;

    const [showInfo, setShowInfo] = useState(false);

    function toggleInfoSection() {
        setShowInfo((prev) => !prev);
    }

    const fetcher = useFetcher({ key: "current-conversation" });
    const sendMessageFetcher = useFetcher<{
        success: boolean;
        createdMessage: Message;
    }>({ key: "send-message" });

    const validationErrors = getValidationErrors(fetcher);

    const currentIntent = fetcher.formData?.get("intent");

    const setToastData = useFetcherToast(fetcher);

    useEffect(() => {
        const isDeletingMessage =
            currentIntent === "delete-message" ||
            currentIntent === "delete-group-message";

        if (isDeletingMessage) {
            setToastData({
                failMessage: "Message deletiong failed.",
                loadingMessage: "Deleting message...",
                toastId: "delete-message",
            });
        }
    }, [fetcher.data]);

    // Clear the message input fields after the user sends a message.
    const sendMessageFormRef = useRef<HTMLFormElement | null>(null);

    useEffect(() => {
        if (
            sendMessageFormRef.current &&
            sendMessageFetcher.state === "submitting"
        ) {
            sendMessageFormRef.current.reset();
        }
    }, [sendMessageFetcher.data]);
    // ==============================================================

    // TODO: Use the 'getValidationErrors' util for validation errors.

    // If the message fails due to validation reasons, show the errors this
    // way since I'm not using react router's fetcher.
    const [sendMessageValidationErrors, setSendMessageValidationErrors] =
        useState<ValidationErrorsType | null>(null);

    useEffect(() => {
        function handleSendMessageErrors(event: Event) {
            const customEvent = event as CustomEvent<ValidationErrorsType>;
            setSendMessageValidationErrors(customEvent.detail || null);
        }

        window.addEventListener("chat:send-message", handleSendMessageErrors);

        return () =>
            window.removeEventListener(
                "chat:send-message",
                handleSendMessageErrors,
            );
    }, []);
    // ==============================================================

    const readMessagesFetcher = useFetcher();

    // Mark messages as read when the component mounts.
    useEffect(() => {
        readMessagesFetcher.submit(
            {},
            {
                action: `/api/conversations/${conversationId}/read`,
                method: "post",
            },
        );
    }, []);

    if (!conversationPromise) {
        console.error("There's no conversation promise.");
        return;
    }

    if (!loggedUser) {
        console.error("There's no logged user.");
        return;
    }

    return (
        <Suspense
            key={conversationId}
            fallback={<CustomPageLoader message="Loading conversation..." />}
        >
            <Await resolve={conversationPromise}>
                {(promise) => {
                    const conversation = promise?.conversation;
                    const messagesNextCursor =
                        promise?.messagesNextCursor ?? null;

                    if (!conversation) {
                        return (
                            <EmptySection
                                message="No conversation"
                                icon="error_med"
                            />
                        );
                    }

                    const isGroup = conversation?.isGroup;
                    const participants = conversation.participants;

                    // User B info
                    const userB = conversation?.participants.find(
                        (p) => p.userId !== loggedUser.id,
                    )?.user;

                    const userBName = userB
                        ? `${userB.firstName} ${userB.lastName}`
                        : null;

                    const userBUsername = userB ? userB.username : null;

                    const userBProfilePicture = isGroup
                        ? conversation.profilePicture
                        : userB?.profilePictureUrl;

                    const userBProfileLink = userB
                        ? `/users/${userB.username}`
                        : "";

                    const headerTitle = isGroup
                        ? conversation.title
                        : userBName;

                    // TODO: Write the style for 'infoVisible' class.
                    // TODO: Handle validation errors.
                    return (
                        <section
                            className={`
                            ${styles.currentConversation}
                            ${classes.flexColumn}
                            ${showInfo ? styles.infoVisible : styles.infoHidden}
                            `}
                        >
                            {sendMessageValidationErrors ? (
                                <ValidationErrors
                                    roundBorders={false}
                                    className={styles.validationErrors}
                                    errors={sendMessageValidationErrors.errors}
                                    title={sendMessageValidationErrors.message}
                                />
                            ) : null}
                            {validationErrors ? (
                                <ValidationErrors
                                    className={styles.validationErrors}
                                    title={validationErrors.message}
                                    errors={validationErrors.errors}
                                />
                            ) : null}
                            <title>
                                {isGroup
                                    ? `${headerTitle} group conversation | Chateá!`
                                    : `Conversation with ${headerTitle} | Chateá!`}
                            </title>
                            <header className={styles.header}>
                                <NavLink
                                    to={isGroup ? "/groups" : userBProfileLink}
                                    title="Go to this user's profile"
                                    className={`
                                    ${styles.userInfo}
                                    ${isGroup ? classes.disabledLink : ""}
                                    ${isGroup ? classes.flexRowStartCenter : ""}
                                    `}
                                >
                                    <img
                                        src={userBProfilePicture || avatar}
                                        alt={headerTitle || "Profile picture"}
                                        className={`
                                        ${classes.profilePictureRound}
                                        ${styles.headerPpf}
                                        `}
                                    />
                                    <div className={styles.names}>
                                        <h1 className={styles.title}>
                                            {headerTitle}
                                        </h1>
                                        {isGroup ? null : (
                                            <p className={styles.username}>
                                                @{userBUsername}
                                            </p>
                                        )}
                                    </div>
                                </NavLink>
                                <button
                                    className={`
                                    ${styles.toggleConversationInfoButton}
                                    ${classes.flexRowStartCenter}
                                    ${classes.noBorderNoOutline}
                                    `}
                                    onClick={toggleInfoSection}
                                >
                                    <span className={styles.text}>
                                        {showInfo ? "Hide" : "Show"}{" "}
                                        conversation info
                                    </span>
                                    <GoogleIcon
                                        icon="page_info"
                                        className={`
                                        ${classes.defaultIcon}
                                        ${styles.icon}
                                        `}
                                    />
                                </button>
                            </header>
                            <ConversationMessages
                                initialMessagesData={{
                                    messages: conversation.messages,
                                    nextCursor: messagesNextCursor,
                                }}
                                conversationParticipants={participants}
                                conversationIsGroup={isGroup}
                            />
                            {showInfo ? (
                                <ConversationInfo
                                    className={styles.conversationInfo}
                                    conversation={conversation}
                                    closeInfo={() => setShowInfo(false)}
                                />
                            ) : null}
                        </section>
                    );
                }}
            </Await>
        </Suspense>
    );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    return (
        <RouteErrorBoundary
            error={error}
            title="An error happened in the current conversation  | Chateá!"
        />
    );
}
