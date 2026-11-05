import type { FilterOption } from "~/types/FilterOption";
import Popover from "../popover/Popover";
import { Form, useSubmit, useLocation } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./FilteringSection.module.css";
import { useEffect, useRef } from "react";

interface FilteringSectionProps {
    currentActiveFilter: string;
    extraFilterOptions?: FilterOption[];
    inputName: string;
    defaultInputValue: string;
    placeholderText: string;
    className?: string;
}

export default function FilteringSection({
    currentActiveFilter,
    extraFilterOptions,
    inputName,
    defaultInputValue,
    placeholderText,
    className,
}: FilteringSectionProps) {
    const location = useLocation();
    const inputRef = useRef<HTMLInputElement>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
    const submit = useSubmit();

    const defaultOptions: FilterOption[] = [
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

    const options = extraFilterOptions
        ? [...defaultOptions, ...extraFilterOptions]
        : defaultOptions;

    useEffect(() => {
        if (defaultInputValue === "" && inputRef.current) {
            inputRef.current.value = "";
        }
    }, [defaultInputValue]);

    return (
        <section
            className={`
                ${styles.filteringSection}
                ${classes.flexRowAlignCenterJustifyBetween}
                ${className ?? ""}
            `}
        >
            <Form
                method="get"
                className={`
                    ${styles.searchForm}
                    ${classes.flexColumn}
                `}
            >
                <label
                    className={classes.textSmallSecondary}
                    htmlFor="search"
                >
                    {placeholderText}
                </label>
                <div
                    className={`
                        ${styles.inputWrapper}
                        ${classes.flexRowStartCenter}
                    `}
                >
                    <div
                        className={`
                            ${styles.iconWrapper}
                            ${classes.gridCenter}
                        `}
                    >
                        <span
                            className={`
                                material-symbols-rounded
                                ${styles.icon}
                            `}
                        >
                            search
                        </span>
                    </div>
                    <input
                        ref={inputRef}
                        className={styles.input}
                        id="search"
                        type="search"
                        name={inputName}
                        defaultValue={defaultInputValue}
                        placeholder="Search..."
                        onChange={(e) => {
                            const form = e.currentTarget.form;

                            if (timeoutRef.current)
                                clearTimeout(timeoutRef.current);

                            timeoutRef.current = setTimeout(
                                () =>
                                    submit(form, {
                                        replace: true,
                                    }),
                                300,
                            );
                        }}
                    />
                </div>
            </Form>
            <Popover
                anchorButtonTitle="Open filter options"
                anchorName="--filter-options"
                popoverTarget="filter-options"
                buttonContent={
                    <span className="material-symbols-rounded">tune</span>
                }
                anchorButtonAriaLabel="Open filter options"
                anchorButtonClass={`
                    ${styles.optionsButton}
                    ${classes.gridCenter}
                    ${classes.outline1}
                `}
                altPopoverClass={styles.filterPopover}
            >
                <Form
                    method="get"
                    className={`
                    ${styles.optionsForm}
                    ${classes.flexColumn}
                    `}
                >
                    <p
                        className={`
                        ${styles.title}
                        ${classes.textSmallSecondary}
                        `}
                    >
                        Filter{" "}
                        {location.pathname.slice(1, location.pathname.length)}
                    </p>
                    <ul className={styles.options}>
                        {options.map((o) => {
                            return (
                                <li
                                    key={o.value}
                                    className={styles.option}
                                >
                                    <button
                                        className={`
                                        ${styles.button}
                                        ${classes.outline1}
                                        ${classes.flexRowStartCenter}
                                        ${
                                            currentActiveFilter &&
                                            currentActiveFilter === o.value
                                                ? styles.selected
                                                : ""
                                        }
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
                                        <span className={styles.text}>
                                            {o.text}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </Form>
            </Popover>
        </section>
    );
}
