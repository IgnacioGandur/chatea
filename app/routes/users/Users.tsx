// CSS
import classes from "~/css/classes.module.css";
import styles from "./Users.module.css";

// Components
import CustomPageLoader from "~/components/custom-page-loader/CustomPageLoader";
import PageHeader from "~/components/page-header/PageHeader";
import LoaderErrorElement from "~/components/loader-error-element/LoaderErrorElement";

// Packages
import * as z from "zod";
import { Suspense } from "react";
import { Await, useFetcher, data } from "react-router";

// Types
import type { Route } from "./+types/Users";
import type { Friendship } from "~/../generated/prisma/client";

// Db
import userModel from "~/db/user.model";
import friendshipModel from "~/db/friendship.model";

// Utilities
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import EmptySection from "~/components/empty-section/EmptySection";
import { getValidationErrors } from "~/utils/getValidationErrors";
import { validateSendFriendshipRequest } from "~/validators/validateSendFriendshipRequest";
import { validateCancelFriendshipRequest } from "~/validators/validateCancelFriendshipRequest";
import { validateFriendshipRequestResponse } from "~/validators/validateFriendshipRequestResponse";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import FilteringSection from "~/components/filtering-section/FilteringSection";
import UsersList from "./UsersList";
import FilteringClear from "~/components/filtering-clear/FilteringClear";

export async function loader({ request }: Route.LoaderArgs) {
    // NOTE: Since this is the initial load of the users page, no cursor is provided.
    const { loggedUserId: userId } = await getLoggedUserId(request);
    let friendshipsPromise: Promise<Friendship[] | null> | undefined;
    const params = new URL(request.url).searchParams;
    const username = params.get("username") ?? "";
    const filter = params.get("filter") ?? "";

    if (userId) {
        friendshipsPromise = friendshipModel.getUserFriendships(userId);
    }

    const usersCountPromise = userModel.getUsersCount();

    return {
        username,
        filter,
        usersPromise: userModel.getUsersPage(username, filter, undefined),
        friendshipsPromise,
        usersCountPromise,
    };
}

const validIntents = [
    "send-friendship-request",
    "cancel-friendship-request",
    "respond-friendship-request",
] as const;

type Intent = (typeof validIntents)[number];

type FormValues = {
    userAId: string;
    userBId: string;
    intent: Intent;
    friendshipId: string;
    response: "accept" | "reject";
};

export async function action({ request }: Route.ActionArgs) {
    const { loggedUserId } = await getLoggedUserId(request);

    if (!loggedUserId) {
        throw data("Forbidden", {
            status: 403,
            statusText: "Only logged users can send friendship requests.",
        });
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
            message: "You provided an invalid intent.",
            errors: intentValidation.error.issues,
        };
    }

    values.userAId = loggedUserId;

    switch (values.intent) {
        case "send-friendship-request": {
            const userAId = Number(values.userAId);
            const userBId = Number(values.userBId);

            const validation = await validateSendFriendshipRequest(
                userAId,
                userBId,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Friendship request failed.",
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

        case "cancel-friendship-request": {
            const userAId = Number(loggedUserId);
            const friendshipId = Number(values.friendshipId);

            const validation = await validateCancelFriendshipRequest(
                userAId,
                friendshipId,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Unable to cancel friendship.",
                    errors: validation.error.issues,
                };
            }

            await friendshipModel.cancelFriendshipRequest(
                validation.data.friendshipId,
            );

            return {
                success: true,
                message: "Friendship request canceled.",
            };
        }

        case "respond-friendship-request": {
            const friendshipId = Number(values.friendshipId);
            const validation = await validateFriendshipRequestResponse(
                Number(loggedUserId),
                friendshipId,
                values.response,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Response to friendship request failed.",
                    errors: validation.error.issues,
                };
            }

            const response = await friendshipModel.handleFriendshipRequest(
                validation.data.response,
                validation.data.friendshipId,
            );

            return {
                success: true,
                message: response,
            };
        }
    }
}

export default function Users({ loaderData }: Route.ComponentProps) {
    const fetcher = useFetcher<typeof action>({ key: "users-page" });

    const {
        usersPromise,
        friendshipsPromise,
        usersCountPromise,
        username,
        filter,
    } = loaderData;

    const validationErrors = getValidationErrors(fetcher);

    return (
        <main className={styles.users}>
            <title>Users | Chatea!</title>
            <meta name="description" content="Meet new friends in Chateá!" />
            <PageHeader
                title="Users"
                icon="groups"
                resolve={usersCountPromise}
                className={classes.flexRowAlignCenterJustifyBetween}
            >
                <FilteringSection
                    inputName="username"
                    defaultInputValue={username}
                    currentActiveFilter={filter}
                />
            </PageHeader>
            {validationErrors && (
                <ValidationErrors
                    errors={validationErrors.errors}
                    title={validationErrors.message}
                />
            )}
            <FilteringClear filter={filter} search={username} />
            <Suspense
                fallback={
                    <CustomPageLoader
                        message="Getting users..."
                        color="var(--color-main)"
                    />
                }
            >
                <Await
                    resolve={usersPromise}
                    errorElement={
                        <LoaderErrorElement
                            icon="bomb"
                            title="We were not able to retrieve users."
                        />
                    }
                >
                    {({ users, nextCursor }) => {
                        if (users.length === 0) {
                            return (
                                <EmptySection
                                    icon="sentiment_worried"
                                    message="Nobody has registered yet..."
                                    linkMessage="Be the first one!"
                                    linkPath="/register"
                                />
                            );
                        }

                        return (
                            <UsersList
                                key={`${username}-${filter}-${users[0].id}`}
                                friendshipsPromise={friendshipsPromise}
                                initialPage={{ users, nextCursor }}
                                username={username}
                                filter={filter}
                            />
                        );
                    }}
                </Await>
            </Suspense>
        </main>
    );
}
