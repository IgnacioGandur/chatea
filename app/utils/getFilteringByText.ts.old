export function getFilteringByText(
    entity: string,
    searchTerm?: unknown,
    orderBy?: unknown,
    extraFilters?: string[],
): string {
    let filteringText = `Filtering ${entity}s by`;

    if (searchTerm || orderBy) {
        switch (true) {
            case Boolean(searchTerm): {
                filteringText = `${filteringText} search term: "${searchTerm}".`;
                break;
            }

            case orderBy === "asc": {
                filteringText = `${filteringText} oldest first.`;
                break;
            }

            case orderBy === "desc": {
                filteringText = `${filteringText} newest first.`;
                break;
            }
        }

        return filteringText;
    }

    return "Undefined filtering.";
}
