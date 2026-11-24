import { NavLink, useLocation } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./FilteringClear.module.css";
import { useFilteringByText } from "~/hooks/useFilteringByText";

interface FilteringClearProps {
    search: string;
    filter: string;
    className?: string;
}

export default function FilteringClear({
    className,
    search,
    filter,
}: FilteringClearProps) {
    const location = useLocation();
    const showComponent = search || filter;
    const filteringByText = useFilteringByText(filter, search);

    return showComponent ? (
        <div
            className={`
            ${className ?? ""}
            ${styles.filteringText}
            ${classes.flexRowAlignCenterJustifyBetween}
            `}
        >
            <p className={classes.textSmallSecondary}>{filteringByText}</p>
            <NavLink
                to={location.pathname}
                className={`
                ${styles.clearFiltersButton}
                ${classes.gridCenter}
                `}
            >
                Clear filter
            </NavLink>
        </div>
    ) : null;
}
