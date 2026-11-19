import type { CustomInputProps } from "~/components/custom-input/CustomInput";
import registerStyles from "../register/register.module.css";
import classes from "~/css/classes.module.css";

// Packages
import { NavLink, redirect, useFetcher } from "react-router";
import { useState } from "react";

// Types
import type { Route } from "./+types/Login";

// Components
import CustomInput from "~/components/custom-input/CustomInput";
import validateUserLogin from "~/validators/validateUserLogin";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import { AnimatePresence, motion } from "motion/react";

// Validators
import { commitSession, getSession } from "~/session.server";

// Db
import userModel from "~/db/user.model";
import { getValidationErrors } from "~/utils/getValidationErrors";
import Blob from "~/components/blob/Blob";
import GradientButton from "~/components/gradient-button/GradientButton";
import { AuthSubmitLoader } from "~/components/auth-submit-loader/AuthSubmitLoader";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import { handleAuthFormInputs } from "~/utils/handleAuthFormInputs";

export async function loader({ request }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);

    if (loggedUserId) {
        throw redirect("/dashboard");
    }
}

type FormValues = {
    username: string;
    password: string;
};

export async function action({ request }: Route.ActionArgs) {
    await new Promise((r) => setTimeout(r, 1000));

    const session = await getSession(request.headers.get("Cookie"));

    const form = await request.formData();
    const values = Object.fromEntries(form) as FormValues;
    const { username, password } = values;

    const validation = await validateUserLogin(username, password);

    if (!validation.success) {
        return {
            success: false,
            message: "There's something wrong with your credentials:",
            errors: validation.error.issues,
        };
    }

    const user = await userModel.get(values.username);

    session.set("userId", String(user!.id));

    return redirect("/conversations", {
        headers: {
            "Set-Cookie": await commitSession(session),
        },
    });
}

export default function Login() {
    const fetcher = useFetcher<typeof action>();

    const [inputs, setInputs] = useState({
        username: "",
        password: "",
    });

    const formInputs: Omit<CustomInputProps, "required" | "onChange">[] = [
        {
            type: "text",
            labelText: "username",
            icon: "face",
            id: "username",
            name: "username",
            placeholder: "john.doe",
            clarification:
                "Should be between 3 and 30 characters long. Only alphanumeric characters, dots and hyphens ('-', '_')",
            value: inputs.username,
        },
        {
            type: "password",
            labelText: "password",
            icon: "lock",
            id: "password",
            name: "password",
            placeholder: "",
            value: inputs.password,
        },
    ];

    const validationErrors = getValidationErrors(fetcher.data);

    const isLogging = fetcher.state === "submitting";

    return (
        <main
            className={`
            ${registerStyles.login}
            ${classes.flexRowCenter}
            `}
        >
            <title>Login | Welcome back to Chateá!</title>
            <meta
                name="description"
                content="Login to your Chateá! account to message your friends!"
            />
            <div
                className={`
                ${registerStyles.content}
                ${classes.flexRow}
                `}
            >
                <div
                    className={`
                    ${registerStyles.leftSide}
                    ${classes.flexColumnStartCenter}
                    `}
                >
                    <h1
                        className={`
                        ${registerStyles.title}
                        ${classes.textWithMainColorsGradient}
                        ${classes.textSlimCenterSecondaryFont}
                        `}
                    >
                        Welcome back!
                    </h1>
                    <div className={registerStyles.blobWrapper}>
                        <Blob />
                    </div>
                </div>
                <div
                    className={`
                    ${registerStyles.verticalSeparator}
                    ${classes.radialGradientWithMainColors}
                    `}
                ></div>
                <div
                    className={`
                    ${classes.flexColumn}
                    ${registerStyles.rightSide}
                    `}
                >
                    <AnimatePresence mode="wait">
                        {isLogging ? (
                            <AuthSubmitLoader
                                key="submittion-loader"
                                mainText="Logging"
                                secondaryText="Logging into your account, please wait..."
                                includeMotionProps={true}
                            />
                        ) : (
                            <motion.div
                                key="form-wrapper"
                                initial={{ opacity: 0 }}
                                animate={{
                                    opacity: 1,
                                    transition: { duration: 1 },
                                }}
                                exit={{ opacity: 0 }}
                                className={`
                                ${classes.flexColumn}
                                ${registerStyles.formWrapper}
                                `}
                            >
                                {validationErrors ? (
                                    <ValidationErrors
                                        roundBorders
                                        title={validationErrors.message}
                                        errors={validationErrors.errors}
                                    />
                                ) : null}
                                <fetcher.Form
                                    className={`
                                    ${classes.flexColumn}
                                    ${registerStyles.loginForm}
                                    `}
                                    method="post"
                                >
                                    <h2 className={registerStyles.formTitle}>
                                        Enter your username and password
                                    </h2>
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
                                                required
                                            />
                                        );
                                    })}
                                    <GradientButton
                                        className={
                                            registerStyles.loginFormButton
                                        }
                                        type="submit"
                                        glow
                                    >
                                        Login
                                    </GradientButton>
                                </fetcher.Form>
                                <div
                                    className={
                                        registerStyles.horizontalSeparator
                                    }
                                >
                                    <span
                                        className={`
                                        ${registerStyles.text}
                                        ${classes.textSmallSecondary}
                                        `}
                                    >
                                        Or
                                    </span>
                                </div>
                                <NavLink
                                    to="/register"
                                    className={`
                                    ${classes.textSmallSecondary}
                                    ${classes.textAlignCenter}
                                    ${registerStyles.registerLink}
                                    `}
                                >
                                    Register if you don't have an account yet.
                                </NavLink>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </main>
    );
}
