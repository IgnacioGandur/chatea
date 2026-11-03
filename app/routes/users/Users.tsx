// CSS
import styles from "./Users.module.css";

// Components
import CustomPageLoader from "~/components/custom-page-loader/CustomPageLoader";
import PageHeader from "~/components/page-header/PageHeader";
import LoaderErrorElement from "~/components/loader-error-element/LoaderErrorElement";

// Packages
import * as z from "zod";
import { Suspense, useRef } from "react";
import { Await, useFetcher, data, useSubmit } from "react-router";

// Types
import type { MaterialSymbol } from "material-symbols";
import type { Route } from "./+types/Users";
import type { Friendship } from "~/../generated/prisma/client";
import type { $ZodIssue } from "zod/v4/core";

// Db
import userModel from "~/db/user.model";
import friendshipModel from "~/db/friendship.model";

// Session
import { getSession } from "~/session.server";

// Utilities
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import EmptySection from "~/components/empty-section/EmptySection";
import { checkForValidationErrors } from "~/utils/checkForValidationErrors";
import { validateSendFriendshipRequest } from "~/validators/validateSendFriendshipRequest";
import { validateCancelFriendshipRequest } from "~/validators/validateCancelFriendshipRequest";
import { validateFriendshipRequestResponse } from "~/validators/validateFriendshipRequestResponse";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import FilteringSection from "~/components/filtering-section/FilteringSection";
import UsersList from "./UsersList";
import FilteringForm from "~/components/filtering-form/FilteringForm";
import FilteringClear from "~/components/filtering-clear/FilteringClear";
import { usersFilters } from "~/db/userFilters";

export function meta({}: Route.MetaArgs) {
    return [
        {
            title: "Users | Chateá!",
        },
        {
            name: "description",
            content: "Meet new friends in Chateá!",
        },
    ];
}

export async function loader({ request }: Route.LoaderArgs) {
    // NOTE: Since this is the initial load of the users page, no cursor is provided.
    const { loggedUserId: userId } = await getLoggedUserId(request);
    let friendshipsPromise: Promise<Friendship[] | null> | undefined;
    const params = new URL(request.url).searchParams;
    const username = params.get("username") ?? "";
    const filter = params.get("filter") ?? "";

    if (userId) {
        friendshipsPromise = friendshipModel.getUserFriendships(userId);
        // friendshipsPromise = new Promise((resolve) => {
        //     setTimeout(() => {
        //         resolve(friendshipModel.getUserFriendships(userId))
        //     }, 4000);
        // })
    }

    return {
        username,
        filter,
        usersPromise: userModel.getUsersPage(username, filter, undefined),
        // usersPromise: new Promise((resolve) => {
        //     setTimeout(() => {
        //         resolve(userModel.getUsersPage(username, filter, undefined));
        //     }, 4000);
        // }),
        friendshipsPromise,
    };
}

type FormValues = {
    userAId: string;
    userBId: string;
    intent:
        | "send-friendship-request"
        | "cancel-friendship-request"
        | "respond-friendship-request";
    friendshipId: string;
    response: "accept" | "reject";
};

export async function action({ request }: Route.ActionArgs) {
    const session = await getSession(request.headers.get("Cookie"));
    const loggedUserId = session.get("userId");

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
            intent: z.enum([
                "send-friendship-request",
                "cancel-friendship-request",
                "respond-friendship-request",
            ]),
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

interface ActionResponse {
    success: boolean;
    message: string;
    errors: $ZodIssue[];
    isSendingMessage: boolean;
}

interface FilterOption {
    icon: MaterialSymbol;
    text: string;
    value: string;
}

export default function Users({ loaderData }: Route.ComponentProps) {
    const fetcher = useFetcher<ActionResponse>({ key: "users-page" });

    const { usersPromise, friendshipsPromise, username, filter } = loaderData;

    const showValidationErrors =
        checkForValidationErrors(fetcher) && !fetcher.data?.isSendingMessage;

    const submit = useSubmit();
    const timeout = useRef<ReturnType<typeof setTimeout>>(null);

    const filteringOptions: FilterOption[] = [
        {
            icon: "clock_arrow_up",
            text: "older first",
            value: "asc",
        },
        {
            icon: "clock_arrow_down",
            text: "newer first",
            value: "desc",
        },
    ];

    const showFilteringByText = !!(
        username ||
        (filter && usersFilters.includes(filter))
    );

    let filteringByText = "";

    if (filter || username) {
        if (filter === "asc" || filter === "desc") {
            filteringByText = `Filtering users by ${filter === "asc" ? "older first" : "newer first"}.`;
        }

        if (username) {
            filteringByText = `Filtering users by usernames that contain: "${username}".`;
        }
    }

    return (
        <main className={styles.users}>
            <PageHeader
                title="Users"
                icon="groups"
            />
            {showValidationErrors && (
                <ValidationErrors
                    errors={fetcher.data!.errors}
                    title={fetcher.data!.message}
                />
            )}
            <FilteringSection
                inputName="username"
                placeholderText="Filter users by username..."
                defaultInputValue={username}
                inputOnChangeFunction={(e) => {
                    const form = e.currentTarget.form;

                    // Clear the timeout everytime a key is pressed.
                    if (timeout.current) clearTimeout(timeout.current);

                    // Fire a submit request after 300ms.
                    timeout.current = setTimeout(
                        () => submit(form, { replace: true }),
                        300,
                    );
                }}
            >
                <FilteringForm
                    legendText="Filter users"
                    options={filteringOptions}
                    optionsContainerClass={styles.optionsList}
                    currentActiveFilter={filter}
                />
            </FilteringSection>
            <FilteringClear
                showComponent={showFilteringByText}
                filteringText={filteringByText}
                navlinkTo="/users"
            />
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
