import classes from "~/css/classes.module.css";
import styles from "./Friends.module.css";
import type { Route } from "./+types/Friends";
import { Await, useFetcher } from "react-router";
import friendshipModel from "~/db/friendship.model";
import { Suspense } from "react";
import EmptySection from "~/components/empty-section/EmptySection";
import PageHeader from "~/components/page-header/PageHeader";
import CustomPageLoader from "~/components/custom-page-loader/CustomPageLoader";
import * as z from "zod";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import FilteringSection from "~/components/filtering-section/FilteringSection";
import FriendsList from "./FriendsList";
import FilteringClear from "~/components/filtering-clear/FilteringClear";
import { getValidationErrors } from "~/utils/getValidationErrors";
import LoaderErrorElement from "~/components/loader-error-element/LoaderErrorElement";

export async function loader({ request }: Route.LoaderArgs) {
    const params = new URL(request.url).searchParams;
    const filter = params.get("filter") ?? "";
    const username = params.get("username") ?? "";

    const { loggedUserId } = await getLoggedUserId(request);

    const friendshipsCountPromise = friendshipModel.countUserFriendships(
        Number(loggedUserId),
    );

    const friendshipsPagePromise = friendshipModel.getFriendshipsPage(
        Number(loggedUserId!),
        undefined,
        filter,
        username,
    );

    return {
        friendshipsCountPromise,
        friendshipsPagePromise,
        filter,
        username,
    };
}

type FormFields = {
    friendshipId: string;
    intent: "send-message" | "cancel-friendship";
};

export async function action({ request }: Route.ActionArgs) {
    const { loggedUserId } = await getLoggedUserId(request);

    if (!loggedUserId) {
        return;
    }

    const formData = await request.formData();
    const values = Object.fromEntries(formData) as FormFields;

    const validation = await z
        .object({
            friendshipId: z.number({
                error: (issue) =>
                    `Friendship ID should be a number. Received: '${issue.input}'.`,
            }),
        })
        .superRefine(async (data, ctx) => {
            const { friendshipId } = data;

            const friendship = await friendshipModel.getFriendshipById(
                data.friendshipId,
            );

            if (!friendship) {
                ctx.addIssue({
                    code: "custom",
                    path: ["friendshipId"],
                    message: `Friendship with an ID of '${friendshipId}' doesn't exist.`,
                });
                return;
            }

            const loggedUserIsParticipant =
                friendship.userAId === Number(loggedUserId) ||
                friendship.userBId === Number(loggedUserId);

            if (!loggedUserIsParticipant) {
                ctx.addIssue({
                    code: "custom",
                    path: ["friendshipId"],
                    message: "You are not part of this friendship.",
                });
            }
        })
        .safeParseAsync({ friendshipId: Number(values.friendshipId) });

    if (!validation.success) {
        return {
            success: false,
            message: "Friendship cancelation failed.",
            errors: validation.error.issues,
        };
    }

    await friendshipModel.cancelFriendshipRequest(validation.data.friendshipId);

    return {
        success: true,
        message: "Friendship canceled.",
    };
}

export default function Friends({ loaderData }: Route.ComponentProps) {
    const fetcher = useFetcher<typeof action>();

    const {
        friendshipsPagePromise,
        friendshipsCountPromise,
        filter,
        username,
    } = loaderData;

    const validationErrors = getValidationErrors(fetcher.data);

    return (
        <main className={styles.friends}>
            <title>Friendships | Chateá!</title>
            <meta name="description" content="All you friends in Chateá!" />
            <PageHeader
                title="Friends"
                icon="handshake"
                resolve={friendshipsCountPromise}
                className={classes.flexRowAlignCenterJustifyBetween}
            >
                <FilteringSection
                    inputPlaceholder="Search friends by username"
                    inputName="username"
                    defaultInputValue={username}
                    currentActiveFilter={filter}
                />
            </PageHeader>
            <FilteringClear filter={filter} search={username} />
            {validationErrors ? (
                <ValidationErrors
                    title={validationErrors.message}
                    errors={validationErrors.errors}
                />
            ) : null}
            <FilteringClear filter={""} search={""} />
            <Suspense
                fallback={
                    <CustomPageLoader
                        message="Getting friends..."
                        color="var(--color-main)"
                    />
                }
            >
                <Await
                    resolve={friendshipsPagePromise}
                    errorElement={
                        <LoaderErrorElement
                            icon="bomb"
                            title="We were not able to get your friends"
                        />
                    }
                >
                    {({ friendships, nextCursor }) => {
                        return friendships.length === 0 ? (
                            <EmptySection
                                message={
                                    username
                                        ? `None of your friends match the username: "${username}".`
                                        : `You don't have any friends yet...`
                                }
                                linkPath={
                                    username
                                        ? `/users?username=${username}`
                                        : `/users`
                                }
                                linkMessage={
                                    username
                                        ? `Maybe ${username} is here?...`
                                        : `You can meet new friends here!`
                                }
                                icon={
                                    username
                                        ? "search_off"
                                        : "sentiment_frustrated"
                                }
                            />
                        ) : (
                            <FriendsList
                                key={`${username}-${filter}-${friendships[0].id}`}
                                initialPage={{
                                    friendships,
                                    nextCursor,
                                }}
                                usernameFilter={username}
                                dateFilter={filter}
                            />
                        );
                    }}
                </Await>
            </Suspense>
        </main>
    );
}
