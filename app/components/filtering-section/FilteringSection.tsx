import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import type { FilterOption } from "~/types/FilterOption";
import Popover from "../popover/Popover";
import { Form, useSubmit, useLocation } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./FilteringSection.module.css";
import { useEffect, useRef, type ReactNode } from "react";

interface FilteringSectionProps {
    currentActiveFilter: string;
    extraFilterOptions?: FilterOption[];
    inputName: string;
    defaultInputValue: string;
    className?: string;
    children?: ReactNode;
    includeEmptyDiv?: boolean;
    inputPlaceholder?: string;
}

export default function FilteringSection({
    currentActiveFilter,
    extraFilterOptions,
    inputName,
    defaultInputValue,
    className,
    includeEmptyDiv = true,
    inputPlaceholder = "Search...",
    children,
}: FilteringSectionProps) {
    const location = useLocation();
    const inputRef = useRef<HTMLInputElement>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
    const submit = useSubmit();

    const defaultOptions: FilterOption[] = [
        {
            icon: "clock_arrow_up",
            text: "oldest first",
            value: "asc",
        },
        {
            icon: "clock_arrow_down",
            text: "newest first",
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

    const form = (
        <Form
            method="get"
            className={`
            ${styles.searchForm}
            ${classes.flexColumn}
            `}
        >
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
                    <GoogleIcon icon="search" className={styles.icon} />
                </div>
                <input
                    ref={inputRef}
                    className={styles.input}
                    id="search"
                    type="search"
                    name={inputName}
                    defaultValue={defaultInputValue}
                    placeholder={inputPlaceholder}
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
    );

    const filterButtonsPopover = (
        <Popover
            anchorButtonTitle="Open filter options"
            anchorName="--filter-options"
            popoverTarget="filter-options"
            buttonContent={<GoogleIcon icon="tune" className={styles.icon} />}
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
                            <li key={o.value} className={styles.option}>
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
                                    <GoogleIcon
                                        icon={o.icon}
                                        className={styles.icon}
                                    />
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
    );

    return (
        <section
            className={`
            ${styles.filteringSection}
            ${classes.flexRowAlignCenterJustifyBetween}
            ${className ?? ""}
            `}
        >
            {includeEmptyDiv ? <div className={styles.empty}></div> : null}
            <div
                className={`
                ${styles.childrenAndFormWrapper}
                ${classes.flexRowStartCenter}
                `}
            >
                {children}
                {form}
            </div>
            {filterButtonsPopover}
        </section>
    );
}
