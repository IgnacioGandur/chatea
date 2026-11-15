import classes from "~/css/classes.module.css";
import styles from "./ConversationMessages.module.css";

interface FileAttachmentProps {
    filename: string;
    fileType: string;
}

export default function FileAttachment({
    filename,
    fileType,
}: FileAttachmentProps) {
    return (
        <div
            className={`
            ${styles.fileAttachment}
            ${classes.flexColumn}
            `}
        >
            <h4 className={styles.attachmentTitle}>Attachment</h4>
            <div
                className={`
                ${styles.iconAndName}
                ${classes.flexRowStartCenter}
                `}
            >
                <span
                    className={`
                    ${styles.icon}
                    material-symbols-rounded
                    `}
                >
                    attachment
                </span>
                <div className={styles.dotSeparator}></div>
                <p
                    className={`
                    ${styles.filename}
                    ${classes.ellipsisOnOverflowingText}
                    `}
                >
                    {filename}
                </p>
            </div>
            <div
                className={`
                ${styles.extensionAndDownload}
                ${classes.flexRowJustifySpaceBetween}
                `}
            >
                <span className={styles.fileExtension}>{fileType}</span>
                <span className={styles.downloadText}>Download</span>
            </div>
        </div>
    );
}
