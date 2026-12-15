import SafeImage from "~/components/safe-image/SafeImage";
import { RouteErrorBoundary } from "~/components/route-error-boundary/RouteErrorBoundary";
import * as z from "zod";
import type { MaterialSymbol } from "material-symbols";
import Popover from "~/components/popover/Popover";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import UserProfileErrorElement from "./UserProfileErrorElement";
import logo from "/images/icon_light.svg";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import classes from "~/css/classes.module.css";
import { format } from "date-fns";
import Skeleton from "./Skeleton";
import styles from "./UserProfile.module.css";
import type { Route } from "./+types/UserProfile";
import userModel from "~/db/user.model";
import { Suspense } from "react";
import { Await, useFetcher, redirect, data } from "react-router";
import { validateSendFriendshipRequest } from "~/validators/validateSendFriendshipRequest";
import friendshipModel from "~/db/friendship.model";
import { validateCancelFriendshipRequest } from "~/validators/validateCancelFriendshipRequest";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import useRootData from "~/hooks/useRootData";
import { getValidationErrors } from "~/utils/getValidationErrors";
import { SendMessageForm } from "~/components/send-message-form/SendMessageForm";
import validateNewMessage from "~/validators/validateNewMessage";
import conversationModel from "~/db/conversation.model";
import messageModel from "~/db/message.model";

export async function loader({ request, params }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);

    const { username } = params;

    const validateUser = await z
        .string("Username should be a string.")
        .trim()
        .superRefine(async (username, ctx) => {
            const user = await userModel.get(username);

            if (!user) {
                ctx.addIssue({
                    code: "custom",
                    path: ["username"],
                    message: `The user with username: "${username}" doesn't exist.`,
                });

                return;
            }
        })
        .safeParseAsync(username);

    if (!validateUser.success) {
        throw data(
            {
                message: `The user with username: "${username}" doesn't exist.`,
                errors: validateUser.error.issues,
            },
            { status: 404, statusText: "Not Found" },
        );
    }

    const dataPromise = userModel.getUserPublicProfileByUsername(
        username,
        loggedUserId ? Number(loggedUserId) : null,
    );

    return { dataPromise };
}

const intents = [
    "send-friendship-request",
    "cancel-friendship",
    "send-message",
] as const;

type ActionIntents = (typeof intents)[number];

type ActionFormValues = {
    intent: ActionIntents;
    friendshipId: string;
    message: string;
};

export async function action({ request, params }: Route.ActionArgs) {
    const { loggedUserId } = await getLoggedUserId(request);

    if (!loggedUserId) {
        throw redirect("/login");
    }

    const formData = await request.formData();
    const intent = formData.get("intent") as ActionIntents;
    const values = Object.fromEntries(formData) as ActionFormValues;
    const userAId = Number(loggedUserId);

    try {
        const user = await userModel.get(params.username);

        if (!user) {
            return {
                success: false,
                message: "Invalid username.",
            };
        }

        switch (intent) {
            case "send-friendship-request": {
                const { id: userBId } = user;

                const validation = await validateSendFriendshipRequest(
                    userAId,
                    userBId,
                );

                if (!validation.success) {
                    return {
                        success: false,
                        message:
                            "We were not able to send the friendship request: ",
                        errors: validation.error.issues,
                    };
                }

                await friendshipModel.create(
                    validation.data.userAId,
                    validation.data.userBId,
                );

                return {
                    success: true,
                    message: "Friendship request sent!",
                };
            }

            case "cancel-friendship": {
                const validate = await validateCancelFriendshipRequest(
                    userAId,
                    Number(user.id),
                );

                if (!validate.success) {
                    return {
                        success: false,
                        message: "Unable to cancel friendship:",
                        errors: validate.error.issues,
                    };
                }

                await friendshipModel.cancelFriendshipRequest(
                    validate.data.friendship.id,
                );

                return {
                    success: true,
                    message: "Friendship canceled!",
                };
            }

            case "send-message": {
                const { message } = values;

                if (!user) {
                    return {
                        success: false,
                        message: "Message recipient doesn't exist.",
                    };
                }

                const messageValidation =
                    await validateNewMessage.safeParseAsync({
                        message,
                        userAId,
                        userBId: Number(user.id),
                    });

                if (!messageValidation.success) {
                    return {
                        success: false,
                        message: "Not able to send your message:",
                        errors: messageValidation.error.issues,
                    };
                }

                const conversation =
                    await conversationModel.getConversationBetweenParticipants(
                        messageValidation.data.userAId,
                        messageValidation.data.userBId,
                    );

                if (conversation) {
                    await messageModel.create(
                        conversation.id,
                        messageValidation.data.message,
                        messageValidation.data.userAId,
                    );

                    return redirect(`/conversations/${conversation.id}`);
                }

                const newConversation = await conversationModel.create(
                    messageValidation.data.userAId,
                    messageValidation.data.userBId,
                    messageValidation.data.message,
                    false,
                );

                return redirect(`/conversations/${newConversation.id}`);
            }

            default: {
                return {
                    success: false,
                    message: "Invalid intent.",
                };
            }
        }
    } catch (error) {
        console.error("Friendship action failed: ", error);
        return {
            success: false,
            message: "Something went wrong, please try again...",
        };
    }
}

export type Stat = {
    name: string;
    count: number | string;
    icon: MaterialSymbol;
};

export default function UserProfile({ loaderData }: Route.ComponentProps) {
    const { dataPromise } = loaderData;
    const rootData = useRootData();
    const loggedUser = rootData?.user;
    const fetcher = useFetcher<typeof action>();

    const currentIntent = fetcher.formData?.get("intent");

    const isSubmittingFriendship =
        fetcher.state === "submitting" && currentIntent !== "send-message";

    const validationErrors = getValidationErrors(fetcher.data);

    const isSendingMessage =
        fetcher.state === "submitting" && currentIntent === "send-message";

    return (
        <Suspense fallback={<Skeleton />}>
            <Await resolve={dataPromise}>
                {(data) => {
                    if (!data)
                        return (
                            <UserProfileErrorElement errorType="not-found" />
                        );

                    const {
                        user,
                        friendshipsCount,
                        ownedGroupsCount,
                        participantGroupsCount,
                        sentMessagesCount,
                    } = data;

                    const stats: Stat[] = [
                        {
                            name: "joined on",
                            count: format(user.joinedOn, "MMMM do, yyyy"),
                            icon: "calendar_month",
                        },
                        {
                            name: "friendships",
                            count: friendshipsCount,
                            icon: "handshake",
                        },
                        {
                            name: "sent messages",
                            count: sentMessagesCount,
                            icon: "comic_bubble",
                        },
                        {
                            name: "owned groups",
                            count: ownedGroupsCount,
                            icon: "crown",
                        },
                        {
                            name: "participant in groups",
                            count: participantGroupsCount,
                            icon: "person_raised_hand",
                        },
                    ];

                    const name = `${user.firstName} ${user.lastName}`;
                    const friendship = data.friendshipStatusWithLoggedUser;
                    const isLoggedUserProfile = data.user.id === loggedUser?.id;

                    const loggedUserIsWaitingForUserBResponse =
                        friendship &&
                        friendship.status === "PENDING" &&
                        friendship.userAId === loggedUser?.id;

                    const friendshipButtonIcon: MaterialSymbol =
                        isSubmittingFriendship
                            ? "progress_activity"
                            : isLoggedUserProfile
                              ? "verified"
                              : friendship && friendship.status === "ACCEPTED"
                                ? "person_remove"
                                : loggedUserIsWaitingForUserBResponse
                                  ? "person_cancel"
                                  : "person_add";

                    const friendshipButtonText = isSubmittingFriendship
                        ? "Handling request..."
                        : isLoggedUserProfile
                          ? "Your profile"
                          : loggedUserIsWaitingForUserBResponse
                            ? "Cancel friendship request"
                            : friendship && friendship.status === "ACCEPTED"
                              ? "Remove from friends"
                              : "Send friendship request";

                    const pageTitle = `${name}'s profile | Chateá!`;

                    return (
                        <main
                            className={`
                            ${styles.userProfile}
                            ${classes.flexColumn}
                            `}
                        >
                            <title>{pageTitle}</title>
                            <div
                                className={[
                                    styles.banner,
                                    classes.linearGradientToBottomMainColors,
                                    classes.flexRowAlignCenterJustifyCenter,
                                ].join(" ")}
                            >
                                <img
                                    className={styles.logo}
                                    src={logo}
                                    alt="Website logo"
                                />
                                <h2 className={styles.title}>Chateá!</h2>
                                <SafeImage
                                    src={user.profilePictureUrl}
                                    alt={name}
                                    className={[
                                        styles.ppf,
                                        classes.correctImage,
                                        classes.profilePictureRound,
                                        classes.pictureBig,
                                    ].join(" ")}
                                />
                            </div>
                            <div
                                className={`
                                ${styles.nameAndFriendship}
                                ${classes.flexRowAlignCenterJustifyBetween}
                                `}
                            >
                                <div className={styles.names}>
                                    <h1 className={styles.name}>{name}</h1>
                                    <p
                                        className={`
                                        ${styles.username}
                                        ${classes.textMainDimmedItalic}
                                        `}
                                    >
                                        @{user.username}
                                    </p>
                                </div>
                                <div
                                    className={`
                                    ${styles.buttons}
                                    ${classes.flexRow}
                                    `}
                                >
                                    {isLoggedUserProfile ? null : (
                                        <Popover
                                            anchorButtonTitle="Send a message to this user"
                                            anchorButtonAriaLabel="Message this user"
                                            anchorButtonClass={`
                                        ${styles.sendMessageButton}
                                        ${classes.flexRowStartCenter}
                                        `}
                                            buttonContent={
                                                <>
                                                    <GoogleIcon
                                                        className={styles.icon}
                                                        icon="comic_bubble"
                                                    />
                                                    <div
                                                        className={
                                                            styles.separator
                                                        }
                                                    ></div>
                                                    <span
                                                        className={styles.text}
                                                    >
                                                        Send mesage
                                                    </span>
                                                </>
                                            }
                                        >
                                            <SendMessageForm
                                                isSubmitting={isSendingMessage}
                                                altFetcher={fetcher}
                                            >
                                                {validationErrors && (
                                                    <ValidationErrors
                                                        title={
                                                            validationErrors.message
                                                        }
                                                        errors={
                                                            validationErrors.errors
                                                        }
                                                        roundBorders
                                                    />
                                                )}
                                                <input
                                                    type="hidden"
                                                    name="intent"
                                                    value="send-message"
                                                />
                                            </SendMessageForm>
                                        </Popover>
                                    )}
                                    <fetcher.Form
                                        method="post"
                                        className={styles.friendshipForm}
                                    >
                                        {friendship ? (
                                            <input
                                                type="hidden"
                                                name="intent"
                                                value="cancel-friendship"
                                            />
                                        ) : (
                                            <input
                                                type="hidden"
                                                name="intent"
                                                value="send-friendship-request"
                                            />
                                        )}
                                        <button
                                            className={[
                                                styles.button,
                                                classes.flexRowStartCenter,
                                                isLoggedUserProfile
                                                    ? styles.disable
                                                    : " ",
                                            ].join(" ")}
                                            type="submit"
                                            disabled={isLoggedUserProfile}
                                        >
                                            <GoogleIcon
                                                className={[
                                                    styles.icon,
                                                    isSubmittingFriendship
                                                        ? classes.spinIcon
                                                        : "",
                                                ].join(" ")}
                                                icon={friendshipButtonIcon}
                                            />
                                            <div
                                                className={styles.separator}
                                            ></div>
                                            <span className={styles.text}>
                                                {friendshipButtonText}
                                            </span>
                                        </button>
                                    </fetcher.Form>
                                </div>
                            </div>
                            <section
                                className={`
                                    ${styles.stats}
                                    ${classes.flexColumn}
                                    `}
                            >
                                <header
                                    className={`
                                    ${styles.header}
                                    ${classes.flexRowStartCenter}
                                    `}
                                >
                                    <GoogleIcon
                                        ariaHidden
                                        icon="query_stats"
                                        className={`
                                        ${styles.icon}
                                        ${classes.textWithMainColorsGradient}
                                        `}
                                    />
                                    <div
                                        aria-hidden
                                        className={`
                                        ${styles.separator}
                                        ${classes.ballSeparator}
                                        `}
                                    ></div>
                                    <h2 className={styles.text}>User stats</h2>
                                </header>
                                <ul
                                    className={`
                                    ${styles.statsContainer}
                                    ${classes.flexRow}
                                    `}
                                >
                                    {stats.map((s) => {
                                        return (
                                            <li
                                                key={s.name}
                                                className={styles.stat}
                                            >
                                                <header
                                                    className={`
                                                    ${styles.statHeader}
                                                    ${classes.flexRowStartCenter}
                                                    `}
                                                >
                                                    <GoogleIcon
                                                        icon={s.icon}
                                                        className={[
                                                            styles.icon,
                                                            classes.textWithMainColorsGradient,
                                                        ].join(" ")}
                                                    />
                                                    <div
                                                        aria-hidden
                                                        className={
                                                            classes.ballSeparator
                                                        }
                                                    ></div>
                                                    <h3
                                                        className={styles.title}
                                                    >
                                                        {s.name}
                                                    </h3>
                                                </header>
                                                <div
                                                    className={
                                                        styles.countWrapper
                                                    }
                                                >
                                                    <span
                                                        className={styles.count}
                                                    >
                                                        {s.count}
                                                    </span>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                            <footer
                                className={`
                                ${styles.footer}
                                ${classes.flexRowCenter}
                                ${classes.textSlimCenterSecondaryFont}
                                `}
                            >
                                <p>Chateá!</p>
                            </footer>
                        </main>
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
            title="We were not able to retrieve this user's profile. | Chateá!"
        />
    );
}
