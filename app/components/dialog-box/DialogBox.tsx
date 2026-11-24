import { GoogleIcon } from "../google-icon/GoogleIcon";
import classes from "~/css/classes.module.css";
import { type ReactNode, useRef } from "react";
import styles from "./DialogBox.module.css";

interface DialogBoxProps {
    dialogBoxClassName?: string;
    headerText: string;
    openModalButtonTitle: string;
    cancelButtonClassName?: string;
    buttonContent: string | ReactNode;
    buttonClassName?: string;
    children?: ReactNode;
}

export default function DialogBox({
    dialogBoxClassName,
    headerText,
    openModalButtonTitle,
    cancelButtonClassName,
    buttonClassName,
    buttonContent,
    children,
}: DialogBoxProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    return (
        <div
            className={`
            ${styles.dialogBox}
            ${dialogBoxClassName ?? ""}
            `}
        >
            <dialog className={styles.dialog} ref={dialogRef}>
                <div
                    className={`
                    ${styles.contentWrapper}
                    ${classes.flexColumn}
                    `}
                >
                    <div
                        className={`
                        ${styles.headerWrapper}
                        ${classes.flexRowAlignCenterJustifyBetween}
                        `}
                    >
                        <h2 className={styles.header}>{headerText}</h2>
                        <button
                            autoFocus
                            onClick={() => dialogRef.current?.close()}
                            className={`
                        ${cancelButtonClassName ?? ""}
                        ${classes.gridCenter}
                        ${styles.closeButton}
                        `}
                        >
                            <GoogleIcon icon="close" className={styles.icon} />
                        </button>
                    </div>
                    {children}
                </div>
            </dialog>
            <button
                className={buttonClassName ?? ""}
                title={openModalButtonTitle}
                onClick={() => dialogRef.current?.showModal()}
            >
                {buttonContent}
            </button>
        </div>
    );
}
