// CSS
import styles from "./register.module.css";
import classes from "~/css/classes.module.css";

// Types
import type { Route } from "./+types/register";

// Packages
import {
    redirect,
    useFetcher,
    type ActionFunctionArgs,
    NavLink,
} from "react-router";
import bcrypt from "bcryptjs";

// Components
import validateUserRegister from "~/validators/validateUserRegister";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import CustomInput, {
    type CustomInputProps,
} from "~/components/custom-input/CustomInput";
import { useState, type ChangeEvent } from "react";
import { getSession, commitSession } from "~/session.server";
import { AnimatePresence, motion } from "motion/react";

// Db
import userModel from "~/db/user.model";
import Blob from "~/components/blob/Blob";
import GradientButton from "~/components/gradient-button/GradientButton";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import { AuthSubmitLoader } from "~/components/auth-submit-loader/AuthSubmitLoader";
import { getValidationErrors } from "~/utils/getValidationErrors";
import { handleAuthFormInputs } from "~/utils/handleAuthFormInputs";

export async function loader({ request }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);

    if (loggedUserId) {
        throw redirect("/dashboard");
    }
}

type FormValues = {
    firstName: string;
    lastName: string;
    username: string;
    password: string;
    confirm: string;
};

export async function action({ request }: ActionFunctionArgs) {
    await new Promise((r) => setTimeout(r, 3000));
    const session = await getSession(request.headers.get("Cookie"));
    const formData = await request.formData();
    const values = Object.fromEntries(formData) as FormValues;
    const { firstName, lastName, username, password } = values;

    const validation = await validateUserRegister.safeParseAsync(values);

    if (!validation.success) {
        return {
            success: false,
            message: "Unable to register, please check the following:",
            errors: validation.error.issues,
        };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create(
        firstName,
        lastName,
        username,
        hashedPassword,
    );

    session.set("userId", String(user.id));

    return redirect(
        `/dashboard?welcome=${encodeURIComponent("Welcome aboard " + user.username + "!")}`,
        {
            headers: {
                "Set-Cookie": await commitSession(session),
            },
        },
    );
}

export default function Register() {
    const fetcher = useFetcher<typeof action>();
    const [inputs, setInputs] = useState({
        firstName: "",
        lastName: "",
        username: "",
        password: "",
        confirm: "",
    });

    const isSubmitting = fetcher.state === "submitting";

    const validationErrors = getValidationErrors(fetcher.data);

    // Passwords
    const passwordsAreEmpty = inputs.password === "" && inputs.confirm === "";
    const passwordsMatch = inputs.password === inputs.confirm;

    const formInputs: Omit<CustomInputProps, "required" | "onChange">[] = [
        {
            className: styles.firstName,
            type: "text",
            labelText: "first name",
            id: "first-name",
            icon: "badge",
            placeholder: "John",
            clarification:
                "First name must only contain letters and be 30 characters max.",
            name: "firstName",
            value: inputs.firstName,
            minLength: 3,
            maxLength: 30,
        },
        {
            className: styles.lastName,
            type: "text",
            labelText: "last name",
            id: "last-name",
            icon: "signature",
            placeholder: "Doe",
            clarification:
                "Last name must only contain letters and be 30 characters max.",
            name: "lastName",
            value: inputs.lastName,
            minLength: 3,
            maxLength: 30,
        },
        {
            className: styles.username,
            type: "text",
            labelText: "username",
            id: "username",
            icon: "face",
            placeholder: "john.doe",
            clarification:
                "Username must be between 3 and 30 characters, can only contain alphanumeric characters, dots and hyphens.",
            name: "username",
            value: inputs.username,
            minLength: 3,
            maxLength: 30,
        },
        {
            className: styles.password,
            type: "password",
            labelText: "password",
            id: "password",
            icon: "lock",
            placeholder: "",
            clarification: "Choose a strong password.",
            name: "password",
            value: inputs.password,
            minLength: 3,
        },
        {
            className: styles.confirmPassword,
            type: "password",
            labelText: "confirm password",
            id: "confirm",
            icon: "lock_reset",
            placeholder: "",
            clarification: "Repeat your password",
            name: "confirm",
            value: inputs.confirm,
        },
    ];

    return (
        <main
            className={`
            ${styles.register}
            ${classes.flexRowCenter}
            `}
        >
            <title>Create an account in Chateá!</title>
            <meta
                name="description"
                content="Join Chateá! | Register a new account so you can start messaging you friends!"
            />
            <section
                className={`
                ${styles.content}
                ${classes.flexRow}
                `}
            >
                <section
                    className={`
                    ${classes.flexColumnStartCenter}
                    ${styles.leftSide}
                    `}
                >
                    <h1
                        className={`
                        ${styles.title}
                        ${classes.textWithMainColorsGradient}
                        ${classes.textSlimCenterSecondaryFont}
                        `}
                    >
                        Create your account!
                    </h1>
                    <div className={styles.blobWrapper}>
                        <Blob />
                    </div>
                </section>
                <div
                    className={`
                    ${styles.verticalSeparator}
                    ${classes.radialGradientWithMainColors}
                    `}
                ></div>
                <section
                    className={`
                    ${styles.rightSide}
                    ${classes.flexColumn}
                    `}
                >
                    <AnimatePresence mode="wait">
                        {isSubmitting ? (
                            <motion.div
                                key="submitting-loader"
                                className={styles.loaderWrapper}
                                initial={{
                                    opacity: 0,
                                }}
                                animate={{
                                    opacity: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                }}
                            >
                                <AuthSubmitLoader
                                    mainText="Please wait..."
                                    secondaryText="We are creating your account..."
                                />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="form-wrapper"
                                className={`
                                ${styles.formWrapper}
                                ${classes.flexColumn}
                                `}
                                initial={{
                                    opacity: 0,
                                }}
                                animate={{
                                    opacity: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                }}
                            >
                                {validationErrors ? (
                                    <ValidationErrors
                                        title={validationErrors.message}
                                        errors={validationErrors.errors}
                                        roundBorders
                                    />
                                ) : null}
                                <fetcher.Form
                                    method="post"
                                    className={`
                                    ${styles.form}
                                    ${classes.flexColumn}
                                    `}
                                >
                                    <h2 className={styles.formTitle}>
                                        Complete your profile details below
                                    </h2>
                                    <div className={styles.inputsContainer}>
                                        {formInputs.map((i) => {
                                            return (
                                                <CustomInput
                                                    key={i.name}
                                                    {...i}
                                                    onChange={(e) =>
                                                        handleAuthFormInputs(
                                                            e,
                                                            setInputs,
                                                        )
                                                    }
                                                    required={false}
                                                />
                                            );
                                        })}
                                    </div>
                                    {!passwordsAreEmpty ? (
                                        <p
                                            className={`
                                            ${classes.textMainDimmedItalic} 
                                            ${styles.passwordTester} 
                                            ${passwordsMatch ? styles.match : styles.dontMatch}
                                            `}
                                        >
                                            {passwordsMatch
                                                ? "The passwords match!"
                                                : "The passwords don't match."}
                                        </p>
                                    ) : null}
                                    <GradientButton
                                        className={`
                                        ${classes.outline1}
                                        ${styles.registerButton}
                                        `}
                                        type="submit"
                                        glow
                                    >
                                        Register
                                    </GradientButton>
                                </fetcher.Form>
                                <div className={styles.horizontalSeparator}>
                                    <span
                                        className={`
                                        ${styles.text}
                                        ${classes.textSmallSecondary}
                                        `}
                                    >
                                        Or
                                    </span>
                                </div>
                                <NavLink
                                    className={`
                                        ${classes.textSmallSecondary}
                                        ${classes.textAlignCenter}
                                        ${styles.registerLink}
                                        `}
                                    to="/login"
                                >
                                    Login if you already have an account.
                                </NavLink>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </section>
            </section>
        </main>
    );
}
