import type { CustomInputProps } from "~/components/custom-input/CustomInput";
import registerStyles from "../register/register.module.css";
import classes from "~/css/classes.module.css";
import styles from "~/routes/register/register.module.css";

// Packages
import { NavLink, redirect, useFetcher, useSearchParams } from "react-router";
import { useState } from "react";

// Types
import type { Route } from "./+types/Login";

// Components
import CustomInput from "~/components/custom-input/CustomInput";
import validateUserLogin from "~/validators/validateUserLogin";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import { AnimatePresence, motion, type MotionProps } from "motion/react";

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
    const [searchParams, setSearchParams] = useSearchParams();
    const redirectMessage = searchParams.get("message");
    const fetcher = useFetcher<typeof action>();

    function clearUrlParams() {
        setSearchParams({}, { replace: true });
    }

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
            placeholder: "",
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

    const motionProps: MotionProps = {
        initial: {
            opacity: 0,
        },
        animate: {
            opacity: 1,
        },
        exit: {
            opacity: 0,
        },
    };

    return (
        <main
            className={[registerStyles.login, classes.flexRowCenter].join(" ")}
        >
            <title>Login | Welcome back to Chateá!</title>
            <meta
                name="description"
                content="Login to your Chateá! account to message your friends!"
            />
            <section className={registerStyles.content}>
                <Blob className={registerStyles.blob} glow />
                <div className={registerStyles.wrapper}>
                    {redirectMessage && !isLogging && (
                        <p className={registerStyles.redirectMessage}>
                            {redirectMessage}
                        </p>
                    )}
                    <h1
                        className={`
                        ${styles.title}
                        ${classes.textWithMainColorsGradient}
                        `}
                    >
                        Welcome back!
                    </h1>
                    <AnimatePresence mode="wait">
                        {isLogging ? (
                            <motion.div
                                {...motionProps}
                                className={`
                                ${classes.flexRowCenter}
                                ${registerStyles.loaderWrapper}
                                ${registerStyles.formWrapper}
                                `}
                            >
                                <AuthSubmitLoader
                                    key="submition-loader"
                                    mainText="Logging in"
                                    secondaryText="Checking your credentials..."
                                />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="form"
                                {...motionProps}
                                className={`
                                ${registerStyles.formWrapper}
                                ${classes.flexColumn}
                                `}
                            >
                                <fetcher.Form
                                    onSubmit={clearUrlParams}
                                    method="post"
                                    className={`
                                    ${registerStyles.form}
                                    ${classes.flexColumnAlignStretchJustifyEnd}
                                    `}
                                >
                                    {validationErrors && (
                                        <ValidationErrors
                                            errors={validationErrors.errors}
                                            title={validationErrors.message}
                                            roundBorders
                                        />
                                    )}
                                    {formInputs.map((i) => {
                                        return (
                                            <CustomInput
                                                key={i.name}
                                                className={i.className}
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
                                    <GradientButton type="submit" glow>
                                        Login
                                    </GradientButton>
                                    <NavLink
                                        to="/register"
                                        className={registerStyles.registerLink}
                                    >
                                        Not registered yet? Create an account!
                                    </NavLink>
                                </fetcher.Form>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </section>
        </main>
    );
}
