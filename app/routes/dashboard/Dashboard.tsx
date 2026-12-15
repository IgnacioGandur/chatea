import { GoogleIcon } from "~/components/google-icon/GoogleIcon";
import PageHeader from "~/components/page-header/PageHeader";
import styles from "./Dashboard.module.css";
import classes from "~/css/classes.module.css";
import type { Route } from "./+types/Dashboard";
import { getLoggedUserId } from "~/utils/getLoggedUserId";
import userModel from "~/db/user.model";
import { Suspense, useId, type ReactNode } from "react";
import { Await, useFetcher, redirect } from "react-router";
import { customFormatDate } from "~/utils/formatDate";
import validateUserUpdate from "~/validators/validateUserUpdate";
import { useFetcherToast } from "~/hooks/useFetcherToast";
import { getValidationErrors } from "~/utils/getValidationErrors";
import ValidationErrors from "~/components/validation-errors/ValidationErrors";
import CustomInput from "~/components/custom-input/CustomInput";
import type { MaterialSymbol } from "material-symbols";
import { supabaseAdmin } from "~/supabase/supabase.server";
import { deleteFolderFromSupabaseBucket } from "~/supabase/deleteBucketFolder";
import { validateProfilePictureUpload } from "~/validators/validateProfilePictureUpload";
import validatePasswordUpdate from "~/validators/validatePasswordUpdate";
import bcrypt from "bcryptjs";
import { Skeleton } from "./Skeleton";
import SafeImage from "~/components/safe-image/SafeImage";

export async function loader({ request }: Route.LoaderArgs) {
    const { loggedUserId } = await getLoggedUserId(request);
    const id = Number(loggedUserId);

    if (!id) {
        throw redirect("/login");
    }

    const profileStatsPromise = userModel.getUserProfileStats(id);

    return {
        profileStatsPromise,
    };
}

const validIntents = [
    "update-profile-picture",
    "upload-profile-picture",
    "update-password",
] as const;

type ValidIntent = (typeof validIntents)[number];

export async function action({ request }: Route.ActionArgs) {
    const { loggedUserId } = await getLoggedUserId(request);
    const uId = Number(loggedUserId);
    const formData = await request.formData();
    const intent = formData.get("intent") as ValidIntent;

    switch (intent) {
        case "update-profile-picture": {
            const profilePictureUrl = formData.get(
                "profilePictureUrl",
            ) as string;

            const validation = await validateUserUpdate(uId, profilePictureUrl);

            if (!validation.success) {
                return {
                    success: false,
                    message:
                        "Error while trying to update your profile picture:",
                    errors: validation.error.issues,
                };
            }

            await userModel.updateUser(
                uId,
                "profilePictureUrl",
                validation.data.profilePictureUrl,
            );

            return {
                success: true,
                message: "User profile updated!",
            };
        }

        case "upload-profile-picture": {
            const file = formData.get("file") as File;
            const uId = Number(loggedUserId);
            const validation = await validateProfilePictureUpload(uId, file);

            if (!validation.success) {
                return {
                    success: false,
                    message: "Profile picture update failed.",
                    errors: validation.error.issues,
                };
            }

            try {
                await deleteFolderFromSupabaseBucket(
                    "profile_pictures",
                    String(loggedUserId),
                );
            } catch (e: any) {
                console.error(
                    "Error while trying to delete files from Supabase bucket folder.",
                    e,
                );

                return {
                    success: false,
                    message: e.message,
                };
            }

            const filePath = `${uId}/${Date.now()}-${validation.data.file.sanitizedName}`;

            const { data: uploadData, error: uploadError } =
                await supabaseAdmin.storage
                    .from("profile_pictures")
                    .upload(filePath, file);

            if (uploadError) {
                console.error("Supabase upload error: ", uploadError);
                return {
                    success: false,
                    message:
                        "Profile picture upload failed. Try again later...",
                };
            }

            const { data } = supabaseAdmin.storage
                .from("profile_pictures")
                .getPublicUrl(uploadData.path);

            await userModel.updateUser(
                uId,
                "profilePictureUrl",
                data.publicUrl,
            );

            return {
                success: true,
                message: "Profile picture updated.",
            };
        }

        case "update-password": {
            const newPassword = formData.get("password") as string;
            const confirmPassword = formData.get("confirmPassword") as string;

            const validation = await validatePasswordUpdate(
                newPassword,
                confirmPassword,
            );

            if (!validation.success) {
                return {
                    success: false,
                    message: "Password update failed: ",
                    errors: validation.error.issues,
                };
            }

            const { password: validatedPassword } = validation.data;

            const hashedPassword = await bcrypt.hash(validatedPassword, 10);

            await userModel.updateUser(uId, "password", hashedPassword);

            return {
                success: true,
                message: "Password updated",
            };
        }
    }
}

export interface Stat {
    icon: MaterialSymbol;
    title: string;
    number: number;
    className: string;
}

interface UpdatePpfPopoverProps {
    title?: string;
    className?: string;
    buttonIcon: MaterialSymbol;
    children: ReactNode;
}

function UpdatePpfPopover({
    title = "Open form",
    className,
    buttonIcon,
    children,
}: UpdatePpfPopoverProps) {
    const id = useId();
    const anchorName = `--${id}`;

    return (
        <div
            className={`
            ${className ?? ""}
            ${styles.updatePpfPopover}
            `}
        >
            <button
                title={title}
                popoverTarget={id}
                style={{
                    anchorName,
                }}
                className={`
                ${styles.button}
                `}
            >
                <GoogleIcon icon={buttonIcon} className={styles.icon} />
            </button>
            <div
                id={id}
                popover="auto"
                style={{
                    positionAnchor: anchorName,
                }}
                className={styles.childrenContainer}
            >
                {children}
            </div>
        </div>
    );
}

export default function Dashboard({ loaderData }: Route.ComponentProps) {
    const fetcher = useFetcher<typeof action>();
    const { profileStatsPromise } = loaderData;

    const setToastData = useFetcherToast(fetcher);

    function onUpdateProfilePictureSubmit() {
        setToastData({
            failMessage: "Error while updating profile picture.",
            loadingMessage: "Updating profile, please wait...",
            toastId: "update-profile",
        });
    }

    function onUpdatePasswordSubmit() {
        setToastData({
            failMessage: "Error while updating your password.",
            loadingMessage: "Updating password, please wait...",
            toastId: "update-password",
        });
    }

    const validationErrors = getValidationErrors(fetcher.data);

    return (
        <main className={styles.dashboard}>
            {validationErrors ? (
                <ValidationErrors
                    title={validationErrors.message}
                    errors={validationErrors.errors}
                />
            ) : null}
            <PageHeader icon="dashboard" title="Dashboard" />
            <Suspense fallback={<Skeleton />}>
                <Await resolve={profileStatsPromise}>
                    {(profile) => {
                        if (!profile || !profile.user) return;

                        const {
                            user: {
                                username,
                                profilePictureUrl,
                                firstName,
                                lastName,
                                joinedOn,
                            },
                            sentMessagesCount,
                            friendshipsCount,
                            totalConversationsCount,
                            privateConversationsCount,
                            groupConversationsCount,
                            ownedGroupsCount,
                        } = profile;

                        const name = `${firstName} ${lastName}`;
                        const joinedOnHumanReadable =
                            customFormatDate(joinedOn);

                        const isNotIdle = fetcher.state !== "idle";

                        const isUpdatingProfilePicture =
                            isNotIdle &&
                            fetcher.formData?.get("profilePictureUrl");

                        const isUploadingProfilePicture =
                            isNotIdle && fetcher.formData?.get("file");

                        const stats: Stat[] = [
                            {
                                icon: "send",
                                className: styles.sentMessages,
                                number: sentMessagesCount,
                                title: "Sent messages",
                            },
                            {
                                icon: "diversity_2",
                                className: styles.totalFriends,
                                number: friendshipsCount,
                                title: "Friends",
                            },
                            {
                                icon: "conversation",
                                className: styles.conversations,
                                number: totalConversationsCount,
                                title: "Conversations",
                            },
                            {
                                icon: "domino_mask",
                                className: styles.privateConversations,
                                number: privateConversationsCount,
                                title: "Private conversations",
                            },
                            {
                                icon: "groups_3",
                                className: styles.groupConversations,
                                number: groupConversationsCount,
                                title: "Group conversations",
                            },
                            {
                                icon: "graph_5",
                                className: styles.ownedGroups,
                                number: ownedGroupsCount,
                                title: "Your groups",
                            },
                        ];

                        const pageTitle = `${name}'s Dashboard | Chateá!`;

                        const updateProfilePictureHeader = (
                            <h4>Update your profile picture</h4>
                        );

                        const submitProfilePictureUpdateFormButton = (
                            <button
                                className={`
                                ${styles.updateButton}
                                ${classes.outline1}
                                ${classes.hoverBackgroundMainColorWithBorder}
                                `}
                                type="submit"
                            >
                                Update
                            </button>
                        );

                        const formHorizontalSeparator = (
                            <div
                                className={`
                                ${styles.horizontalSeparator}
                                ${classes.radialGradientWithMainColors}
                                `}
                            ></div>
                        );

                        return (
                            <div className={styles.profile}>
                                <title>{pageTitle}</title>
                                <article
                                    className={`
                                    ${styles.user}
                                    ${classes.flexColumn}
                                    `}
                                >
                                    <PageHeader
                                        icon="account_circle"
                                        title="Current Profile"
                                    />
                                    <div
                                        className={`
                                        ${styles.info}
                                        ${classes.flexColumnCenter}
                                        `}
                                    >
                                        <h1
                                            className={`
                                            ${classes.titleMain}
                                            ${styles.title}
                                            `}
                                        >
                                            {name}
                                        </h1>
                                        <div
                                            className={`
                                            ${styles.ppfWrapper}
                                            ${classes.profilePictureRound}
                                            ${classes.pictureGiant}
                                            ${classes.flexRowAlignCenterJustifyCenter}
                                            `}
                                        >
                                            {isUpdatingProfilePicture ||
                                            isUploadingProfilePicture ? (
                                                <div
                                                    className={`
                                                    ${classes.profilePictureRound}
                                                    ${classes.pictureGiant}
                                                    ${classes.suspenseBackgroundAnimation}
                                                    `}
                                                ></div>
                                            ) : (
                                                <>
                                                    <SafeImage
                                                        src={profilePictureUrl}
                                                        alt={name}
                                                        className={[
                                                            classes.profilePictureRound,
                                                            classes.pictureGiant,
                                                            styles.ppf,
                                                        ].join(" ")}
                                                    />
                                                    <UpdatePpfPopover
                                                        title="Update your profile picture by uploading an image file"
                                                        className={`
                                                        ${classes.gridCenter}
                                                        ${styles.updatePpfButton}
                                                        ${styles.uploadFileImage}
                                                        `}
                                                        buttonIcon="person_edit"
                                                    >
                                                        <fetcher.Form
                                                            onSubmit={
                                                                onUpdateProfilePictureSubmit
                                                            }
                                                            encType="multipart/form-data"
                                                            method="post"
                                                            className={`
                                                            ${styles.updateProfilePictureForm}
                                                            ${classes.flexColumn}
                                                            `}
                                                        >
                                                            {
                                                                updateProfilePictureHeader
                                                            }
                                                            {
                                                                formHorizontalSeparator
                                                            }
                                                            <input
                                                                type="hidden"
                                                                name="intent"
                                                                value="upload-profile-picture"
                                                            />
                                                            <label htmlFor="profile-picture-file">
                                                                Upload a profile
                                                                picture
                                                            </label>
                                                            <input
                                                                className={
                                                                    styles.fileInput
                                                                }
                                                                type="file"
                                                                accept="image/*"
                                                                name="file"
                                                                id="profile-picture-file"
                                                            />
                                                            <p
                                                                className={
                                                                    styles.clarification
                                                                }
                                                            ></p>
                                                            {
                                                                submitProfilePictureUpdateFormButton
                                                            }
                                                        </fetcher.Form>
                                                    </UpdatePpfPopover>
                                                    <UpdatePpfPopover
                                                        title="Update your profile picture by using an image link"
                                                        className={`
                                                        ${classes.gridCenter}
                                                        ${styles.updatePpfButton}
                                                        ${styles.useLinkImage}
                                                        `}
                                                        buttonIcon="image_arrow_up"
                                                    >
                                                        <fetcher.Form
                                                            onSubmit={
                                                                onUpdateProfilePictureSubmit
                                                            }
                                                            method="post"
                                                            className={`
                                                            ${styles.updateProfilePictureForm}
                                                            ${classes.flexColumn}
                                                            `}
                                                        >
                                                            {
                                                                updateProfilePictureHeader
                                                            }
                                                            {
                                                                formHorizontalSeparator
                                                            }
                                                            <input
                                                                type="hidden"
                                                                name="intent"
                                                                value="update-profile-picture"
                                                            />
                                                            <CustomInput
                                                                type="text"
                                                                labelText="Image URL"
                                                                id="image-url"
                                                                icon="link_2"
                                                                placeholder="https://www.images.com/sample.png"
                                                                clarification="The URL should point to an image."
                                                                required
                                                                name="profilePictureUrl"
                                                            />
                                                            {
                                                                submitProfilePictureUpdateFormButton
                                                            }
                                                        </fetcher.Form>
                                                    </UpdatePpfPopover>
                                                </>
                                            )}
                                        </div>
                                        <p
                                            className={`
                                            ${styles.username}
                                            ${classes.subText} 
                                            `}
                                        >
                                            @{username}
                                        </p>
                                        <time
                                            className={`
                                            ${classes.textMainDimmedItalic}
                                            ${styles.joinDate}
                                            `}
                                        >
                                            Account created on{" "}
                                            {joinedOnHumanReadable}
                                        </time>
                                    </div>
                                </article>
                                <div
                                    className={`
                                    ${styles.stats}
                                    ${classes.flexColumn}
                                    `}
                                >
                                    <PageHeader
                                        icon="bar_chart_4_bars"
                                        title="Stats"
                                        className={styles.statsHeader}
                                    />
                                    <div
                                        className={`
                                        ${classes.flexRow}
                                        ${styles.statsContainer}
                                        `}
                                    >
                                        {stats.map((s, i) => {
                                            return (
                                                <section
                                                    key={i}
                                                    className={`
                                                    ${styles.stat}
                                                    ${classes.flexColumn}
                                                    ${s.className}
                                                    `}
                                                >
                                                    <header
                                                        className={`
                                                        ${classes.flexRowStartCenter}
                                                        ${styles.header}
                                                        `}
                                                    >
                                                        <GoogleIcon
                                                            icon={s.icon}
                                                            className={`
                                                            ${styles.icon}
                                                            ${classes.iconWithGradientColors}
                                                            `}
                                                        />
                                                        <div
                                                            className={`
                                                            ${classes.ballSeparator}
                                                            ${styles.ballSeparator}
                                                            `}
                                                        ></div>
                                                        <h2
                                                            className={
                                                                classes.titleSmallMainFont
                                                            }
                                                        >
                                                            {s.title}
                                                        </h2>
                                                    </header>
                                                    <div
                                                        className={
                                                            styles.numberWrapper
                                                        }
                                                    >
                                                        <p
                                                            className={
                                                                styles.number
                                                            }
                                                        >
                                                            {s.number}
                                                        </p>
                                                    </div>
                                                </section>
                                            );
                                        })}
                                    </div>
                                </div>
                                <section
                                    className={`
                                        ${styles.password}
                                        ${classes.flexColumn}
                                    `}
                                >
                                    <PageHeader
                                        className={styles.passwordHeader}
                                        icon="key"
                                        title="Password"
                                    />
                                    <fetcher.Form
                                        onSubmit={onUpdatePasswordSubmit}
                                        method="post"
                                        className={`
                                        ${styles.updatePasswordForm}
                                        ${classes.flexColumn}
                                        `}
                                    >
                                        <input
                                            type="hidden"
                                            name="intent"
                                            value="update-password"
                                        />
                                        <CustomInput
                                            type="password"
                                            labelText="Update your password"
                                            id="password"
                                            icon="lock"
                                            clarification="Use a strong password."
                                            required
                                            name="password"
                                            placeholder="******"
                                        />
                                        <CustomInput
                                            type="password"
                                            labelText="Confirm your password"
                                            id="confirm-password"
                                            icon="lock_reset"
                                            clarification="Repeat your password."
                                            required
                                            name="confirmPassword"
                                            placeholder="******"
                                        />
                                        <button
                                            type="submit"
                                            className={`
                                            ${styles.updatePasswordButton}
                                            ${classes.outline1}
                                            ${classes.buttonHoverStyleMainColor}
                                            `}
                                        >
                                            Update password
                                        </button>
                                    </fetcher.Form>
                                </section>
                            </div>
                        );
                    }}
                </Await>
            </Suspense>
        </main>
    );
}
