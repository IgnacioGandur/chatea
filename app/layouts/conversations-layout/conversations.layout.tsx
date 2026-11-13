import type { FilterOption } from "~/types/FilterOption";
import classes from "~/css/classes.module.css";
import styles from "./conversations.layout.module.css";
import { Outlet, useParams, useSearchParams } from "react-router";
import ConversationsSidebar from "~/routes/conversations/conversations-sidebar/ConversationsSidebar";
import type { Route } from "./+types/conversations.layout";
import conversationsModel from "~/db/conversation.model";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import PageHeader from "~/components/page-header/PageHeader";
import FilteringSection from "~/components/filtering-section/FilteringSection";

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
    const m = searchParams.get("m");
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

    return (
        <main
            className={`
            ${styles.conversations}
            ${classes.flexRow}
            `}
        >
            {m ? <p className={styles.urlMessage}>{String(m)}</p> : null}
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
                    inputName="q"
                    defaultInputValue={q}
                    placeholderText="Search conversations by title or username"
                    className={styles.filteringSection}
                    currentActiveFilter={filter}
                    extraFilterOptions={options}
                    wrapInContainer={false}
                    showLabelText={false}
                />
            </PageHeader>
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
                <Outlet />
            </div>
        </main>
    );
}
