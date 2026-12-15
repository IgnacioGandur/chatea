import toast from "react-hot-toast";
import FilteringClear from "~/components/filtering-clear/FilteringClear";
import type { FilterOption } from "~/types/FilterOption";
import classes from "~/css/classes.module.css";
import styles from "./conversations.layout.module.css";
import { NavLink, Outlet, useParams, useSearchParams } from "react-router";
import ConversationsSidebar from "~/routes/conversations/conversations-sidebar/ConversationsSidebar";
import type { Route } from "./+types/conversations.layout";
import conversationsModel from "~/db/conversation.model";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import PageHeader from "~/components/page-header/PageHeader";
import FilteringSection from "~/components/filtering-section/FilteringSection";
import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import { useEffect } from "react";

export async function loader({ request }: Route.LoaderArgs) {
    const { loggedUserId: userId } = await getLoggedUserId(request);
    const params = new URL(request.url).searchParams;
    const q = params.get("q") ?? "";
    const filter = params.get("filter") ?? "";

    const conversationsPagePromise =
        conversationsModel.getUserConversationsPage(
            Number(userId!),
            q,
            filter,
            undefined,
        );

    const conversationsCountPromise =
        conversationsModel.getUserConversationsCount(Number(userId));

    return { conversationsPagePromise, conversationsCountPromise, q, filter };
}

export default function ConversationLayout({
    loaderData,
}: Route.ComponentProps) {
    const [searchParams] = useSearchParams();
    const message = searchParams.get("message");

    const paramMessages = {
        "group-deleted": "Your group was deleted!",
        "left-group": "You left the group!",
    } as const;

    const { id: conversationId } = useParams();
    const { conversationsPagePromise, conversationsCountPromise, q, filter } =
        loaderData;

    const options: FilterOption[] = [
        {
            icon: "groups_3",
            text: "group conversations",
            value: "groups",
        },
        {
            icon: "domino_mask",
            text: "private conversations",
            value: "private",
        },
    ];

    useEffect(() => {
        if (message && message in paramMessages) {
            toast.success(paramMessages[message as keyof typeof paramMessages]);
        }
    }, [message]);

    return (
        <main
            className={`
            ${conversationId ? styles.conversationSelected : ""}
            ${styles.conversations}
            ${classes.flexRow}
            `}
        >
            <PageHeader
                icon="conversation"
                title="Conversations"
                className={`
                ${styles.header}
                ${classes.flexRowAlignCenterJustifyBetween}
                `}
                resolve={conversationsCountPromise}
            >
                <FilteringSection
                    inputPlaceholder="Group title or user's username"
                    inputName="q"
                    defaultInputValue={q}
                    className={styles.filteringSection}
                    currentActiveFilter={filter}
                    extraFilterOptions={options}
                />
            </PageHeader>
            <FilteringClear
                search={q}
                filter={filter}
                className={styles.clearFiltering}
            />
            <ConversationsSidebar
                titleOrUsername={q}
                filter={filter}
                className={styles.sidebar}
                conversationsPagePromise={conversationsPagePromise}
            />
            <div
                key={conversationId}
                className={`
                ${styles.outletWrapper}
                ${classes.flexRow}
                `}
            >
                <NavLink
                    title="Back to conversation list"
                    aria-label="Back to conversation list"
                    to="/conversations"
                    className={`
                    ${styles.backToConversationsButton}
                    ${classes.flexRowCenter}
                    `}
                >
                    <GoogleIcon className={styles.icon} icon="arrow_left_alt" />
                </NavLink>
                <Outlet />
            </div>
        </main>
    );
}
