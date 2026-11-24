import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import { useState, useEffect } from "react";
import classes from "~/css/classes.module.css";
import styles from "./InputTypeFile.module.css";

interface InputTypeFileProps {
    className?: string;
}

export default function InputTypeFile({ className }: InputTypeFileProps) {
    const [file, setFile] = useState<File | null>(null);

    useEffect(() => {
        function clearFile() {
            setFile(null);
        }

        window.addEventListener("chat:send-message", clearFile);

        return () => window.removeEventListener("chat:send-message", clearFile);
    }, []);

    return (
        <div
            className={`
            ${className ?? ""}
            ${styles.inputTypeFile}
            `}
        >
            <label
                htmlFor="upload-file"
                className={`
                ${styles.visibleFileButton}
                ${classes.gridCenter}
                ${classes.outline1}
                `}
            >
                <GoogleIcon
                    icon="attach_file"
                    className={`
                    ${styles.icon}
                    ${file ? styles.filePresent : ""}
                    `}
                />
            </label>
            <input
                onChange={(e) => setFile(e.currentTarget.files?.[0] ?? null)}
                className={styles.hiddenFileInput}
                id="upload-file"
                type="file"
                name="file"
            />
            <div
                className={`
                ${styles.filename}
                ${classes.flexRowStartCenter}
                `}
            >
                <span className={styles.text}>
                    {file ? file.name : "No file selected."}
                </span>
                <button
                    title="Delete file"
                    onClick={() => setFile(null)}
                    type="button"
                >
                    <GoogleIcon icon="delete" className={styles.icon} />
                </button>
            </div>
        </div>
    );
}
