import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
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
                <GoogleIcon icon="attachment" className={styles.icon} />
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
