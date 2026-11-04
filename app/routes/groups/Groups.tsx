// CSS
import styles from "./Groups.module.css";
import classes from "~/css/classes.module.css";

// Packages
import * as z from "zod";
import { Suspense, useRef, useEffect } from "react";
import { Await, data, redirect, useFetcher, useSubmit } from "react-router";

// Types
import type { MaterialSymbol } from "material-symbols";
import type { Route } from "./+types/Groups";
import type { $ZodIssue } from "zod/v4/core";

// Components
import PageHeader from "~/components/page-header/PageHeader";
import CustomPageLoader from "~/components/custom-page-loader/CustomPageLoader";
import LoaderErrorElement from "~/components/loader-error-element/LoaderErrorElement";
import EmptySection from "~/components/empty-section/EmptySection";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";

// DB
import groupsModel from "~/db/groups.model";

// Session
import { getSession } from "~/session.server";

// Validators
import { validateGroupCreation } from "~/validators/validateGroupCreation";

// Utiliites
import { checkForValidationErrors } from "~/utils/checkForValidationErrors";

// Hooks
// import { useFetcherToast } from "~/hooks/useFetcherToast";
import validateLeavingOrJoiningGroup from "~/validators/validateLeavingOrJoiningGroup";
import GroupsGrid from "./GroupsGrid";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import { groupFilters, type GroupFilter } from "~/db/groupFilters";
import FilteringSection from "~/components/filtering-section/FilteringSection";
import FilteringForm from "~/components/filtering-form/FilteringForm";
import FilteringClear from "~/components/filtering-clear/FilteringClear";

export function meta({}: Route.MetaArgs) {
    return [
        { title: "Groups | Chateá!" },
        {
            name: "description",
            content:
                "Find and join groups to chat with people who share interests with you in Chateá!",
        },
    ];
}

export async function loader({ request }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);
    const params = new URL(request.url).searchParams;
    const title = params.get("title") ?? "";
    const rawFilter = params.get("filter");
    const uId = Number(loggedUserId);

    let filter: GroupFilter | undefined = undefined;

    if (rawFilter && groupFilters.includes(rawFilter)) {
        filter = rawFilter;
    }

    const groupsCountPromise = groupsModel.getGroupsCount();

    return {
        title,
        filter,
        groupsCountPromise,
        groupsPagePromise: filter
            ? groupsModel.getGroupsPage(undefined, title, filter, uId)
            : groupsModel.getGroupsPage(undefined, title),
    };
}

const validIntents = ["create-group", "join-group", "leave-group"] as const;

type ValidIntent = (typeof validIntents)[number];

type FormValues = {
    intent: ValidIntent;
    title: string;
    description: string;
    conversationId: string;
};

export async function action({ request }: Route.ActionArgs) {
    const session = await getSession(request.headers.get("Cookie"));
    const userId = session.get("userId");

    if (!userId) {
        return data("Unauthorized.", {
            status: 401,
            statusText: "This route is for logged users only.",
        });
    }

    await new Promise((r) => setTimeout(r, 3000));

    const formData = await request.formData();
    const values = Object.fromEntries(formData) as FormValues;
    const validationErrorMessage =
        "Unable to create group, please check the following: ";

    const intentValidation = z
        .object({
            intent: z.enum(validIntents, {
                error: (issue) =>
                    `Invlid intent value. Received: '${issue.input}'.`,
            }),
        })
        .safeParse({ intent: values.intent });

    if (!intentValidation.success) {
        return {
            success: false,
            message: validationErrorMessage,
            errors: intentValidation.error.issues,
        };
    }

    switch (values.intent) {
        case "create-group": {
            const validation = await validateGroupCreation.safeParseAsync({
                title: values.title,
                description: values.description,
            });

            if (!validation.success) {
                return {
                    success: false,
                    message: validationErrorMessage,
                    errors: validation.error.issues,
                };
            }

            await groupsModel.create(
                validation.data.title,
                validation.data.description,
                userId,
            );

            return {
                success: true,
                message: "Group created!",
            };
        }

        case "join-group": {
            const conversationId = Number(values.conversationId);

            const validation = await validateLeavingOrJoiningGroup(
                conversationId,
                Number(userId),
                false,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Not able to join group.",
                    errors: validation.error.issues,
                };
            }

            await groupsModel.addParticipantToGroup(
                conversationId,
                Number(userId),
            );

            return redirect(`/conversations/${validation.data.conversationId}`);
        }

        case "leave-group": {
            const conversationId = Number(values.conversationId);

            const validation = await validateLeavingOrJoiningGroup(
                conversationId,
                Number(userId),
                true,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Error while trying to leave group:",
                    errors: validation.error.issues,
                };
            }

            await groupsModel.leaveGroup(conversationId, Number(userId));

            return {
                success: true,
                message: "You left the group!",
            };
        }
    }
}

interface ActionResponse {
    success: boolean;
    message: string;
    errors?: $ZodIssue[];
}

interface FilterOption {
    icon: MaterialSymbol;
    text: string;
    value: string;
}

export default function Groups({ loaderData }: Route.ComponentProps) {
    const { groupsPagePromise, groupsCountPromise, title, filter } = loaderData;

    const fetcher = useFetcher<ActionResponse>({ key: "groups" });
    const inputRef = useRef<HTMLInputElement>(null);

    const submit = useSubmit();
    const timeout = useRef<ReturnType<typeof setTimeout>>(null);

    // Validation errors
    const hasValidationErrors = checkForValidationErrors(fetcher);

    // const setToastData = useFetcherToast(fetcher);

    const filterOptions: FilterOption[] = [
        {
            icon: "person_raised_hand",
            text: "joined groups",
            value: "joined-groups",
        },
        {
            icon: "hub",
            text: "owned groups",
            value: "owned-groups",
        },
        {
            icon: "clock_arrow_up",
            text: "older groups",
            value: "asc",
        },
        {
            icon: "clock_arrow_down",
            text: "newer groups",
            value: "desc",
        },
    ];

    const showFilteringByText = !!(
        title ||
        (filter && groupFilters.includes(filter))
    );

    let filteringByText = "";

    if (filter || title) {
        if (title) {
            filteringByText = `Filtering groups by title: "${title}".`;
        }

        if (filter === "asc" || filter === "desc") {
            filteringByText = `Filtering groups by creation date: ${filter === "asc" ? "older first" : "newest first"}.`;
        }

        if (filter === "owned-groups" || filter === "joined-groups") {
            filteringByText = `Filtering groups by ${filter === "owned-groups" ? "groups you own" : "groups you joined"}.`;
        }
    }

    useEffect(() => {
        if (title === "" && inputRef.current) {
            inputRef.current.value = "";
        }
    }, [title]);

    return (
        <main
            className={`
                ${styles.groups}
                ${classes.flexColumn}
            `}
        >
            <PageHeader
                icon="groups_3"
                title="Groups"
                resolve={groupsCountPromise}
            />
            {hasValidationErrors ? (
                <ValidationErrors
                    title={fetcher.data!.message}
                    errors={fetcher.data!.errors || []}
                />
            ) : null}
            <FilteringSection
                inputName="title"
                placeholderText="Search group by it's title..."
                defaultInputValue={title}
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
                    legendText="Filter groups"
                    options={filterOptions}
                    optionsContainerClass={styles.optionsGrid}
                    currentActiveFilter={filter}
                />
            </FilteringSection>
            <FilteringClear
                showComponent={showFilteringByText}
                filteringText={filteringByText}
                navlinkTo="/groups"
            />
            <Suspense
                fallback={<CustomPageLoader message="Getting groups..." />}
            >
                <Await
                    resolve={groupsPagePromise}
                    errorElement={
                        <LoaderErrorElement
                            icon="bomb"
                            title="Unable to get groups."
                        />
                    }
                >
                    {({ groups, nextCursor }) => {
                        return groups.length === 0 ? (
                            <EmptySection
                                icon={title ? "search_off" : "group_off"}
                                message={
                                    title
                                        ? `No groups match: ${title}.`
                                        : "Nobody has created a group yet."
                                }
                            />
                        ) : (
                            <GroupsGrid
                                key={`${title}-${groups[0]?.id}`}
                                initialPage={{
                                    groups,
                                    nextCursor,
                                }}
                                searchTitle={title}
                                filter={filter}
                            />
                        );
                    }}
                </Await>
            </Suspense>
        </main>
    );
}
