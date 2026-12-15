import classes from "~/css/classes.module.css";
import { GoogleIcon } from "../google-icon/GoogleIcon";
import type { HandleAuthFormInputs } from "~/utils/handleAuthFormInputs";
import type { MaterialSymbol } from "material-symbols";
import styles from "./CustomInput.module.css";
import { useState, type ChangeEvent, useRef } from "react";

export interface CustomInputProps {
    className?: string;
    type?: "text" | "password" | "file";
    labelText: string;
    id: string;
    icon: MaterialSymbol;
    placeholder: string;
    clarification?: string;
    required: boolean;
    name: string;
    value?: string;
    onChange?: (
        e: ChangeEvent<HTMLInputElement>,
    ) => void | HandleAuthFormInputs;
    minLength?: number;
    maxLength?: number;
    defaultValue?: string;
}

export default function CustomInput({
    className,
    type = "text",
    labelText,
    icon,
    id,
    placeholder,
    clarification,
    required,
    name,
    value,
    onChange,
    minLength,
    maxLength,
    defaultValue,
}: CustomInputProps) {
    const inputFileRef = useRef<HTMLInputElement | null>(null);
    const [hasFile, setHasFile] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    function togglePasswordVisibility() {
        setShowPassword((prevState) => !prevState);
    }

    function deselectFile() {
        setHasFile(false);
        if (inputFileRef.current) {
            inputFileRef.current.value = "";
        }
    }

    function onChangeFile(e: React.ChangeEvent<HTMLInputElement>) {
        setHasFile(!!e.currentTarget.files);
    }

    return (
        <div className={[styles.customInput, className ?? ""].join(" ")}>
            <label className={styles.label} htmlFor={id}>
                {labelText}
            </label>
            <div className={styles.wrapper}>
                <GoogleIcon icon={icon} className={styles.icon} />
                <div className={styles.separator}></div>
                {type === "file" ? (
                    <>
                        <input
                            onChange={onChangeFile}
                            ref={inputFileRef}
                            className={[
                                styles.input,
                                type === "file" ? styles.file : "",
                            ].join(" ")}
                            type="file"
                            name={name}
                            id={id}
                            placeholder={placeholder}
                            required={required}
                        />
                        {hasFile && (
                            <button
                                title="Deselect file"
                                className={[
                                    styles.deselectFileButton,
                                    classes.outline1,
                                    classes.flexRowCenter,
                                ].join(" ")}
                                onClick={deselectFile}
                                type="button"
                            >
                                <GoogleIcon
                                    icon="delete"
                                    className={styles.icon}
                                />
                            </button>
                        )}
                    </>
                ) : (
                    <input
                        className={styles.input}
                        type={
                            type === "password" && !showPassword
                                ? "password"
                                : "text"
                        }
                        id={id}
                        name={name}
                        placeholder={placeholder}
                        value={value}
                        onChange={onChange ? onChange : undefined}
                        required={required}
                        minLength={minLength}
                        maxLength={maxLength}
                        defaultValue={defaultValue}
                    />
                )}
                {type === "password" ? (
                    <button
                        className={styles.togglePasswordVisibility}
                        title={showPassword ? "Hide password" : "Show password"}
                        onClick={togglePasswordVisibility}
                        type="button"
                    >
                        <GoogleIcon
                            icon={
                                showPassword ? "visibility_off" : "visibility"
                            }
                            className={styles.icon}
                        />
                    </button>
                ) : null}
            </div>
            {clarification ? (
                <p className={styles.clarification}>{clarification}</p>
            ) : null}
        </div>
    );
}
