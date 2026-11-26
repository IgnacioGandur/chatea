import friendshipModel from "~/db/friendship.model";
import * as z from "zod";

export async function validateCancelFriendshipRequest(
    userAId: number,
    userBId: number,
) {
    return z
        .object({
            userAId: z.number("User A ID should be a number."),
            userBId: z.number("User B ID should be a number."),
        })
        .transform(async (data, ctx) => {
            const { userAId: a, userBId: b } = data;

            const friendship =
                await friendshipModel.getFriendshipBetweenUserIds(a, b);

            if (!friendship) {
                ctx.issues.push({
                    code: "custom",
                    message: "No friendship exists between user A and user B.",
                    input: data,
                });
                return z.NEVER;
            }

            return { ...data, friendship };
        })
        .safeParseAsync({ userAId, userBId });
}
