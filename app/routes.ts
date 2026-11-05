import {
    type RouteConfig,
    route,
    index,
    layout,
    prefix,
} from "@react-router/dev/routes";

export default [
    index("routes/home/home.tsx"),
    route("users", "./routes/users/Users.tsx"),
    route("users/:username", "./routes/user-profile/UserProfile.tsx"),
    route("register", "./routes/register/register.tsx"),
    route("login", "./routes/login/Login.tsx"),
    route("about", "./routes/about/About.tsx"),

    // Routes only for logged users.
    layout("./layouts/only-logged-users.tsx", [
        route("groups", "./routes/groups/Groups.tsx"),
        route("logout", "./routes/logout.tsx"),

        // Dashboard
        route("dashboard", "./routes/dashboard/Dashboard.tsx"),

        // Conversations
        route(
            "conversations",
            "./layouts/conversations-layout/conversations.layout.tsx",
            [
                index(
                    "./routes/conversations/outlets/conversations-index/ConversationsIndex.tsx",
                ),
                route(
                    ":id",
                    "./routes/conversations/outlets/current-conversation/CurrentConversation.tsx",
                ),
            ],
        ),

        // layout("./layouts/conversations-layout/conversations.layout.tsx", [
        //     ...prefix("conversations", [
        //         index(
        //             "./routes/conversations/outlets/conversations-index/ConversationsIndex.tsx",
        //         ),
        //         route(
        //             ":id",
        //             "./routes/conversations/outlets/current-conversation/CurrentConversation.tsx",
        //         ),
        //     ]),
        // ]),

        // Friendships
        route("friends", "./routes/friends/Friends.tsx"),

        // Actions
        route("send-message", "./actions/send-message.ts"),
        route(
            "respond-friendship-request",
            "./actions/respond-friendship-request.ts",
        ),

        // API
        route("api/friends", "./routes/api.friends/route.ts"),
        route("api/users", "./routes/api.users/route.ts"),

        // Load conversations for the 'FloatingConversations' component.
        route("api/groups", "./routes/api.groups/route.ts"),
        route("api/conversations", "./routes/api.conversations/route.ts"),

        route(
            "/api/conversations/:id",
            "./routes/api.conversations.$id/route.ts",
        ),

        // Load more messages
        route(
            "api/conversations/:id/messages",
            "./routes/api.conversations.$id.messages/route.ts",
        ),
    ]),
] satisfies RouteConfig;
