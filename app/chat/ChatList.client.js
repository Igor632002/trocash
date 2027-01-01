"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { fetchUserConversations } from "@/lib/dal/chat";
import { copy as UI_COPY } from "@/lib/uiResources";
import { getOfferImageAlt } from "@/lib/offerImageAlt";
import styles from "./ChatList.module.css";

export default function ChatList() {
    const router = useRouter();

    const [conversations, setConversations] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [user, setUser] =
        useState(null);

    const [language, setLanguage] = useState("pt");

    useEffect(() => {
        const storedLanguage = window.localStorage.getItem("trocash-language");
        if (["pt", "en", "uk"].includes(storedLanguage)) setLanguage(storedLanguage);
    }, []);

    useEffect(() => {
        loadConversations();
    }, []);

    async function loadConversations() {
        setLoading(true);
        setError("");

        try {
            const { data, error: authError } =
                await supabase.auth.getUser();

            if (authError) {
                throw authError;
            }

            const currentUser = data?.user;

            if (!currentUser) {
                setError("Please sign in.");
                return;
            }

            setUser(currentUser);

            const result =
                await fetchUserConversations(
                    currentUser.id
                );

            setConversations(result);
        } catch (err) {
            console.error(
                "Chat list error:",
                err
            );

            setError(
                err?.message ||
                "Failed to load conversations."
            );
        } finally {
            setLoading(false);
        }
    }

    function openConversation(
        conversationId
    ) {
        router.push(
            "/chat/" + conversationId
        );
    }

    function formatMessageDate(value) {
        if (!value) {
            return "";
        }

        return new Date(value).toLocaleString(
            "pt-PT",
            {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit"
            }
        );
    }

    if (loading) {
        return (
            <main className={styles.page}>
                <h1 className={styles.title}>
                    Mensagens
                </h1>

                <p>Carregando...</p>
            </main>
        );
    }

    return (
        <main className={styles.page}>

            <h1 className={styles.title}>
                Mensagens
            </h1>

            {error && (
                <div
                    className={styles.empty}
                    style={{ color: "red" }}
                >
                    {error}
                </div>
            )}

            {!error &&
                conversations.length === 0 && (
                    <div className={styles.empty}>
                        Você ainda não tem conversas.
                    </div>
                )}

            {conversations.length > 0 && (
                <div className={styles.list}>

                    {conversations.map(
                        (conversation) => {

                            const otherUser =
                                conversation.user1_id ===
                                user?.id
                                    ? conversation.user2
                                    : conversation.user1;

                            const lastMessage =
                                conversation.lastMessage;

                            const image =
                                conversation.offers
                                    ?.image_url ||
                                "/placeholder.png";

                            return (
                                <button
                                    key={
                                        conversation.conversation_id
                                    }
                                    type="button"
                                    className={styles.item}
                                    onClick={() =>
                                        openConversation(
                                            conversation.conversation_id
                                        )
                                    }
                                >

                                    <img
                                        src={image}
                                        alt={conversation.offers?.image_url
                                            ? getOfferImageAlt(conversation.offers.title, UI_COPY[language])
                                            : ""}
                                        className={styles.image}
                                    />

                                    <div className={styles.content}>

                                        <div className={styles.top}>

                                            <span className={styles.offer}>
                                                {conversation
                                                    .offers
                                                    ?.title ||
                                                    "Oferta"}
                                            </span>

                                            {lastMessage && (
                                                <span className={styles.time}>
                                                    {formatMessageDate(
                                                        lastMessage.created_at
                                                    )}
                                                </span>
                                            )}

                                        </div>

                                        <div className={styles.user}>
                                            {otherUser
                                                ?.display_name ||
                                                "Utilizador"}
                                        </div>

                                        {lastMessage ? (
                                            <div className={styles.message}>
                                                {
                                                    lastMessage.message
                                                }
                                            </div>
                                        ) : (
                                            <div className={styles.message}>
                                                Ainda não há
                                                mensagens.
                                            </div>
                                        )}

                                    </div>

                                    {conversation.unreadCount >
                                        0 && (
                                            <span className={styles.unread}>
                                                {
                                                    conversation.unreadCount
                                                }
                                            </span>
                                        )}

                                </button>
                            );
                        }
                    )}

                </div>
            )}
        </main>
    );
}
