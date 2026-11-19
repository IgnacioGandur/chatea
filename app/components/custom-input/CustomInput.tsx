import type { HandleAuthFormInputs } from "~/utils/handleAuthFormInputs";
import type { MaterialSymbol } from "material-symbols";
import styles from "./CustomInput.module.css";
import { useState, type ChangeEvent } from "react";

export interface CustomInputProps {
    className?: string;
    type?: "text" | "password";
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
}: CustomInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    function togglePasswordVisibility() {
        setShowPassword((prevState) => !prevState);
    }

    return (
        <div
            className={`
            ${styles.customInput}
            ${className ?? ""}
        `}
        >
            <label className={styles.label} htmlFor={id}>
                {labelText}
            </label>
            <div className={styles.wrapper}>
                <span className={`material-symbols-rounded ${styles.icon}`}>
                    {icon}
                </span>
                <div className={styles.separator}></div>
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
                />
                {type === "password" ? (
                    <button
                        className={styles.togglePasswordVisibility}
                        title={showPassword ? "Hide password" : "Show password"}
                        onClick={togglePasswordVisibility}
                        type="button"
                    >
                        <span
                            className={`
                            material-symbols-rounded
                            ${styles.icon}
                            `}
                        >
                            {showPassword ? "visibility_off" : "visibility"}
                        </span>
                    </button>
                ) : null}
            </div>
            {clarification ? (
                <p className={styles.clarification}>{clarification}</p>
            ) : null}
        </div>
    );
}
