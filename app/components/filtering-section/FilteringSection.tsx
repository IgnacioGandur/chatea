import type { ReactNode } from "react";
import Popover from "../popover/Popover";
import { Form } from "react-router";
import classes from "~/css/classes.module.css";
import styles from "./FilteringSection.module.css";
import { useEffect, useRef } from "react";

interface FilteringSectionProps {
    inputName: string;
    defaultInputValue: string;
    placeholderText: string;
    inputOnChangeFunction: (e: React.ChangeEvent<HTMLInputElement>) => void;
    children: ReactNode;
}

export default function FilteringSection({
    inputName,
    defaultInputValue,
    placeholderText,
    inputOnChangeFunction,
    children,
}: FilteringSectionProps) {
    const inputRef = useRef<HTMLInputElement>(null);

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
            `}
        >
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
                        id="title"
                        type="search"
                        name={inputName}
                        defaultValue={defaultInputValue}
                        placeholder={placeholderText}
                        onChange={inputOnChangeFunction}
                    />
                </div>
            </Form>
            <Popover
                anchorName="--filter-options"
                popoverTarget="filter-options"
                buttonContent={
                    <span className="material-symbols-rounded">filter_alt</span>
                }
                anchorButtonAriaLabel="Open filter options"
                anchorButtonClass={`
                        ${classes.roundDefaultButton}
                        ${classes.gridCenter}
                    `}
                altPopoverClass={styles.filterPopover}
            >
                {children}
            </Popover>
        </section>
    );
}
