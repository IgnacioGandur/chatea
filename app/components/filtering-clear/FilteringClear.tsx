import { NavLink } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./FilteringClear.module.css";

interface FilteringClearProps {
    showComponent: boolean;
    filteringText: string;
    navlinkTo: string;
}

export default function FilteringClear({
    showComponent,
    filteringText,
    navlinkTo,
}: FilteringClearProps) {
    return showComponent ? (
        <div
            className={`
                ${styles.filteringText}
                ${classes.flexRowAlignCenterJustifyBetween}
            `}
        >
            <p className={classes.textSmallSecondary}>{filteringText}</p>
            <NavLink
                to={navlinkTo}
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
