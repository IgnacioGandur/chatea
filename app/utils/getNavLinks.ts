import type { MaterialSymbol } from "material-symbols";

export type Link = {
    to: string;
    text: string;
    icon: MaterialSymbol;
};

const commonLinks: Link[] = [
    {
        to: "/about",
        icon: "info",
        text: "about",
    },
];

const loggedLinks: Link[] = [
    {
        to: "/dashboard",
        icon: "dashboard_2",
        text: "dashboard",
    },
    {
        to: "/conversations",
        icon: "conversation",
        text: "conversations",
    },
    {
        to: "/users",
        icon: "group",
        text: "users",
    },
    {
        to: "/groups",
        icon: "group_work",
        text: "groups",
    },
    {
        to: "/friends",
        icon: "diversity_2",
        text: "friends",
    },
];

const unloggedLinks: Link[] = [
    {
        to: "/",
        icon: "home",
        text: "home",
    },
    {
        to: "/login",
        icon: "login",
        text: "login",
    },
    {
        to: "/register",
        icon: "signature",
        text: "register",
    },
];

export function getLinks(userIsLogged: boolean): Link[] {
    return [...(userIsLogged ? loggedLinks : unloggedLinks), ...commonLinks];
}
