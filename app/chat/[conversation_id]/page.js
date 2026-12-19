import ChatView from "./ChatView.client";

export default async function ChatPage({ params, searchParams }) {
    const { conversation_id } = await params;
    const { lang } = await searchParams;
    const language = ["pt", "en", "uk"].includes(lang) ? lang : null;

    return (
        <ChatView
            conversationId={conversation_id}
            language={language}
        />
    );
}