import type { StateMessage } from "~/routes/conversations/outlets/current-conversation/conversation-messages/ConversationMessages";

export default function deduplicateMessages(
    previousMessages: StateMessage[],
    newMessages: StateMessage[],
): StateMessage[] {
    const messagesMap = new Map<number, StateMessage>();

    for (const message of previousMessages) {
        messagesMap.set(Number(message.id), message);
    }

    for (const message of newMessages) {
        messagesMap.set(Number(message.id), message);
    }

    return Array.from(messagesMap.values()).sort((a, b) => {
        return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
    });
}
