import { GoogleIcon } from "../google-icon/GoogleIcon";
import classes from "~/css/classes.module.css";
import { type ReactNode, useRef } from "react";
import styles from "./DialogBox.module.css";

interface DialogBoxProps {
    dialogBoxClassName?: string;
    openModalButtonTitle: string;
    cancelButtonClassName?: string;
    buttonContent: string | ReactNode;
    buttonClassName?: string;
    children?: ReactNode;
    dialogClassName?: string;
}

export default function DialogBox({
    dialogBoxClassName,
    openModalButtonTitle,
    cancelButtonClassName,
    buttonClassName,
    buttonContent,
    children,
    dialogClassName,
}: DialogBoxProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    return (
        <div className={[styles.dialogBox, dialogBoxClassName ?? ""].join(" ")}>
            <dialog
                className={[styles.dialog, dialogClassName ?? ""].join(" ")}
                ref={dialogRef}
            >
                <div
                    className={[styles.contentWrapper, classes.flexColumn].join(
                        " ",
                    )}
                >
                    <button
                        style={{
                            width: "fit-content",
                        }}
                        title="Close this modal"
                        aria-label="Close this modal"
                        autoFocus
                        onClick={() => dialogRef.current?.close()}
                        className={[
                            cancelButtonClassName ?? "",
                            classes.flexRowCenter,
                            classes.outline1,
                            styles.closeButton,
                        ].join(" ")}
                    >
                        <GoogleIcon icon="close" className={styles.icon} />
                    </button>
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
