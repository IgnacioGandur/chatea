import classes from "~/css/classes.module.css";
import styles from "./Friends.module.css";
import type { Route } from "./+types/Friends";
import { getSession } from "~/session.server";
import { Await, data, useFetcher, useSubmit } from "react-router";
import friendshipModel from "~/db/friendship.model";
import { Suspense, useEffect, useRef } from "react";
import EmptySection from "~/components/empty-section/EmptySection";
import PageHeader from "~/components/page-header/PageHeader";
import CustomPageLoader from "~/components/custom-page-loader/CustomPageLoader";
import * as z from "zod";
import type { $ZodIssue } from "zod/v4/core";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import toast from "react-hot-toast";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import FilteringSection from "~/components/filtering-section/FilteringSection";
import type { FilterOption } from "~/types/FitlerOptions";
import FilteringForm from "~/components/filtering-form/FilteringForm";
import FriendsList from "./FriendsList";
import FilteringClear from "~/components/filtering-clear/FilteringClear";

export function meta({}: Route.MetaArgs) {
    return [
        { title: "Friendships | Chateá!" },
        { name: "description", description: "All you friends in Chateá!" },
    ];
}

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
    const session = await getSession(request.headers.get("Cookie"));
    const userId = session.get("userId");

    if (!userId) {
        throw data("Unauthorized.", {
            status: 401,
            statusText: "Only logged users can perform this action.",
        });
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
                friendship.userAId === Number(userId) ||
                friendship.userBId === Number(userId);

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

type ActionResponse = {
    success: boolean;
    message: string;
    errors?: $ZodIssue[];
};

function SuspenseFallback() {
    return (
        <div
            className={`
                ${styles.suspenseTitle}
                ${classes.flexRowStartCenter}
            `}
        >
            <span
                className={`
                    ${styles.count}
                    ${classes.suspenseBackgroundAnimation}
                `}
            >
                0
            </span>
            <h2 className={styles.text}>Friends</h2>
        </div>
    );
}

export default function Friends({ loaderData }: Route.ComponentProps) {
    const fetcher = useFetcher<ActionResponse>();

    const {
        friendshipsPagePromise,
        friendshipsCountPromise,
        filter,
        username,
    } = loaderData;

    // Notifications if there's a response from the action function.
    useEffect(() => {
        if (!fetcher.data) return;

        if (fetcher.data && fetcher.data.success) {
            toast.success(fetcher.data.message);
        } else {
            toast.error(fetcher.data?.message);
        }
    }, [fetcher.data]);

    // Loading notification
    useEffect(() => {
        if (fetcher.state !== "idle") {
            toast.loading("Handling request, wait...", {
                id: "friendship",
            });
        } else {
            toast.dismiss("friendship");
        }
    }, [fetcher.state]);

    // Validation errors
    const hasValidationErrors = fetcher.data && !fetcher.data?.success;
    const validationErrorMessage = fetcher.data?.message;
    const validationErrors = fetcher.data?.errors;

    const showValidationErrors =
        hasValidationErrors && validationErrorMessage && validationErrors;

    const filterOptions: FilterOption[] = [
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
        username || filterOptions.some((o) => o.value === filter)
    );

    let filteringByText = "";

    if (filterOptions.some((o) => o.value === filter)) {
        filteringByText = `Filtering friends by ${filter === "asc" ? "older first" : "newer first"}.`;
    }

    if (username) {
        filteringByText = `Filtering friends by username: "${username}".`;
    }

    const submit = useSubmit();
    const timeout = useRef<ReturnType<typeof setTimeout>>(null);

    return (
        <main className={styles.friends}>
            <PageHeader
                title="Friends"
                icon="handshake"
            >
                <Suspense fallback={<SuspenseFallback />}>
                    <Await resolve={friendshipsCountPromise}>
                        {(count) => {
                            return (
                                <h2 className={styles.title}>
                                    {count} {count === 1 ? "Friend" : "Friends"}
                                </h2>
                            );
                        }}
                    </Await>
                </Suspense>
            </PageHeader>
            {showValidationErrors ? (
                <ValidationErrors
                    title={validationErrorMessage}
                    errors={validationErrors}
                />
            ) : null}
            <FilteringSection
                placeholderText="Search friends by username..."
                inputName="username"
                defaultInputValue={username}
                inputOnChangeFunction={(e) => {
                    const form = e.currentTarget.form;

                    if (timeout.current) clearTimeout(timeout.current);

                    timeout.current = setTimeout(
                        () => submit(form, { replace: true }),
                        300,
                    );
                }}
            >
                <FilteringForm
                    currentActiveFilter={filter}
                    legendText="Filter friends"
                    options={filterOptions}
                    optionsContainerClass={classes.flexRow}
                />
            </FilteringSection>
            <FilteringClear
                filteringText={filteringByText}
                showComponent={showFilteringByText}
                navlinkTo="/friends"
            />
            <Suspense
                fallback={
                    <CustomPageLoader
                        message="Getting friends..."
                        color="var(--color-main)"
                    />
                }
            >
                <Await resolve={friendshipsPagePromise}>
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
