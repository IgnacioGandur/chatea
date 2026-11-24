import { useLocation } from "react-router";

function getBaseText(entity: string) {
    return `Filtering ${entity} by `;
}

type RouteBasedFilter = Record<string, { filters?: Record<string, string> }>;

export function useFilteringByText(
    orderBy: string,
    searchTerm?: string,
): string {
    const location = useLocation();

    const entity = location.pathname.split("/")[1] ?? "";
    const base = getBaseText(entity);

    const baseFilters: Record<string, string> = {
        asc: `${getBaseText(entity)} oldest first.`,
        desc: `${getBaseText(entity)} newest first.`,
    };

    const routeBasedFilters: RouteBasedFilter = {
        conversations: {
            filters: {
                groups: `${getBaseText(entity)} group conversations.`,
                private: `${getBaseText(entity)} private conversations.`,
            },
        },
        users: {},
        groups: {
            filters: {
                "owned-groups": `${getBaseText(entity)} owned groups.`,
                "joined-groups": `${getBaseText(entity)} joined groups.`,
            },
        },
        friends: {},
    };

    if (searchTerm) {
        return `${base} search term: "${searchTerm}".`;
    }

    const filters = {
        ...baseFilters,
        ...routeBasedFilters[entity]?.filters,
    };

    return filters[orderBy] ?? "Invalid filter.";
}
