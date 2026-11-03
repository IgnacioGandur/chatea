import type { MaterialSymbol } from "material-symbols";
import { Form } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./FilteringForm.module.css";

interface FilteringOption {
    icon: MaterialSymbol;
    text: string;
    value: string;
}

interface FilteringFormProps {
    legendText: string;
    options: FilteringOption[];
    optionsContainerClass?: string;
    currentActiveFilter: string | undefined;
}

export default function FilteringForm({
    legendText,
    options,
    optionsContainerClass,
    currentActiveFilter,
}: FilteringFormProps) {
    return (
        <Form
            method="get"
            className={`
                ${styles.form}
                ${classes.flexColumn}
            `}
        >
            <p
                className={`
                    ${styles.title}
                    ${classes.textSmallSecondary}
                `}
            >
                {legendText}
            </p>
            <ul
                className={`
                    ${styles.options}
                    ${optionsContainerClass ?? classes.flexRowStartCenter}
                `}
            >
                {options.map((o) => {
                    return (
                        <li
                            key={o.value}
                            className={`
                                ${styles.option}
                            `}
                        >
                            <button
                                className={`
                                    ${styles.button}
                                    ${classes.outline1}
                                    ${classes.flexRowStartCenter}
                                    ${currentActiveFilter && currentActiveFilter === o.value ? styles.selected : ""}
                                `}
                                name="filter"
                                value={o.value}
                                type="submit"
                            >
                                <span
                                    aria-hidden
                                    className={`
                                        ${styles.icon}
                                        material-symbols-rounded
                                    `}
                                >
                                    {o.icon}
                                </span>
                                <div
                                    aria-hidden
                                    className={styles.separator}
                                ></div>
                                <span className={styles.text}>{o.text}</span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </Form>
    );
}
