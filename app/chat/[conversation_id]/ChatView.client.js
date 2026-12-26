"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import PageControls from "@/app/components/PageControls.client";
import { copy as UI_COPY } from "@/lib/uiResources";

export default function ChatView({ conversationId, language }) {
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [user, setUser] = useState(null);
    const [otherUserName, setOtherUserName] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [activeLanguage, setActiveLanguage] = useState(language || "pt");
    const ui = UI_COPY[activeLanguage] || UI_COPY.pt;

    useEffect(() => {
        const storedLanguage = window.localStorage.getItem("trocash-language");
        const selectedLanguage = ["pt", "en", "uk"].includes(language)
            ? language
            : ["pt", "en", "uk"].includes(storedLanguage)
                ? storedLanguage
                : "pt";

        setActiveLanguage(selectedLanguage);
        document.documentElement.lang = selectedLanguage;
    }, [language]);

    useEffect(() => {
        loadChat();
    }, [conversationId]);


    useEffect(() => {
        if (!conversationId) {
            return;
        }

        const channel = supabase
            .channel("chat-" + conversationId)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "messages",
                    filter:
                        "conversation_id=eq." + conversationId
                },
                (payload) => {
                    console.log(
                        "Realtime message:",
                        payload.new
                    );

                    setMessages((prev) => {
                        const exists = prev.some(
                            (item) =>
                                item.message_id ===
                                payload.new.message_id
                        );

                        if (exists) {
                            return prev;
                        }

                        return [...prev, payload.new];
                    });
                }
            )
            .subscribe((status) => {
                console.log(
                    "Chat realtime status:",
                    status
                );
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [conversationId]);

    async function markMessageAsRead(messageId) {

        const { data, error } = await supabase.rpc(
            "mark_message_as_read",
            {
                p_message_id: messageId
            }
        );

        if (error) {
            console.error(
                "Mark message as read error:",
                error
            );
            return false;
        }

        return true;
    }

    async function loadChat() {
        setLoading(true);
        setError("");
        setOtherUserName(null);

        try {
            // 1. Поточний користувач
            const { data: userData, error: userError } = await supabase.auth.getUser();

            if (userError) { throw userError; }

            const currentUser = userData?.user;

            if (!currentUser) {
                setError("chatSignInRequired");
                return;
            }

            const { data: debugUser, error: debugError } =
                await supabase.rpc("debug_current_user");

            setUser(currentUser);

            const { data: conversation, error: conversationError } = await supabase
                .from("conversations")
                .select(`
                    user1_id,
                    user2_id,
                    user1:profiles!conversations_user1_id_fkey (display_name),
                    user2:profiles!conversations_user2_id_fkey (display_name)
                `)
                .eq("conversation_id", conversationId)
                .or(`user1_id.eq.${currentUser.id},user2_id.eq.${currentUser.id}`)
                .maybeSingle();

            if (conversationError || !conversation) {
                console.error("Chat participant loading error:", conversationError || "Conversation not found");
                setError("failedToLoadChatParticipant");
            } else {
                const otherUser = conversation.user1_id === currentUser.id
                    ? conversation.user2
                    : conversation.user1;
                setOtherUserName(otherUser?.display_name?.trim() || "");
            }

            // 2. Завантажуємо повідомлення
            const { data, error: messagesError } = await supabase
                .from("messages")
                .select("*")
                .eq("conversation_id", conversationId)
                .order("created_at", {
                    ascending: true
                });

            if (messagesError) {
                throw messagesError;
            }

            const loadedMessages = data || [];

            // Позначаємо прочитаними повідомлення,
            // які надіслав інший користувач
            for (const message of loadedMessages) {
                if (
                    message.sender_id !== currentUser.id &&
                    !message.is_read
                ) {
                    const marked = await markMessageAsRead(
                        message.message_id
                    );

                    if (marked) {
                        message.is_read = true;
                    }
                }
            }

            setMessages([...loadedMessages]);

            const unreadMessages = (data || []).filter(
                (message) =>
                    message.sender_id !== currentUser.id &&
                    !message.is_read
            );

            for (const message of unreadMessages) {
                const marked = await markMessageAsRead(
                    message.message_id
                );

                if (marked) {
                    message.is_read = true;
                }
            }

        } catch (err) {
            console.error("Chat loading error:", err);
            setError(err?.message || "failedToLoadChat");
        } finally {
            setLoading(false);
        }
    }

    async function sendMessage() {
        const messageText = text.trim();

        if (!messageText) {
            return;
        }

        if (!user) {
            setError("chatSignInRequired");
            return;
        }

        if (sending) {
            return;
        }

        setSending(true);
        setError("");

        try {
            const { data, error: insertError } = await supabase
                .from("messages")
                .insert([
                    {
                        conversation_id: Number(conversationId),
                        sender_id: user.id,
                        message: messageText
                    }
                ])
                .select("*")
                .single();

            if (insertError) {
                throw insertError;
            }

            setMessages((prev) => [...prev, data]);
            setText("");
        } catch (err) {
            console.error("Send message error:", err);
            setError(err?.message || "failedToSendMessage");
        } finally {
            setSending(false);
        }
    }

    function handleKeyDown(event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    }

    if (loading) {
        return (
            <div style={{ padding: "30px" }}>
                {ui.loadingChat}
            </div>
        );
    }

    return (
        <main
            style={{
                maxWidth: "700px",
                margin: "16px auto",
                padding: "20px"
            }}
        >
            <h1>{ui.chatTitle}</h1>

            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px"
                }}
            >
                <div>
                    <p style={{ margin: 0 }}>
                        {ui.conversationLabel}: {conversationId}
                    </p>
                    {otherUserName !== null && (
                        <p style={{ margin: "6px 0 0" }}>
                            {ui.chatParticipantLabel}: {otherUserName || ui.anonymousLabel}
                        </p>
                    )}
                </div>
                <PageControls style={{ marginBottom: 0, width: "auto" }} />
            </div>

            <div
                style={{
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    minHeight: "350px",
                    padding: "20px",
                    marginTop: "20px",
                    marginBottom: "15px"
                }}
            >
                {messages.length === 0 ? (
                    <p>{ui.noMessages}</p>
                ) : (
                    messages.map((item) => {
                        const mine =
                            item.sender_id === user?.id;

                        return (
                            <div
                                key={item.message_id}
                                style={{
                                    display: "flex",
                                    justifyContent: mine
                                        ? "flex-end"
                                        : "flex-start",
                                    marginBottom: "10px"
                                }}
                            >
                                <div
                                    style={{
                                        maxWidth: "70%",
                                        padding: "10px 14px",
                                        borderRadius: "10px",
                                        color: "#111936",
                                        background: mine
                                            ? "#ffe0a3"
                                            : "#d9eaff"
                                    }}
                                >
                                    {item.message}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {error && (
                <div
                    style={{
                        color: "red",
                        marginBottom: "10px"
                    }}
                >
                    {{
                        chatSignInRequired: ui.chatSignInRequired,
                        failedToLoadChat: ui.failedToLoadChat,
                        failedToLoadChatParticipant: ui.failedToLoadChatParticipant,
                        failedToSendMessage: ui.failedToSendMessage
                    }[error] || error}
                </div>
            )}

            <div
                style={{
                    display: "flex",
                    gap: "10px"
                }}
            >
                <textarea
                    value={text}
                    onChange={(event) =>
                        setText(event.target.value)
                    }
                    onKeyDown={handleKeyDown}
                    placeholder={ui.messagePlaceholder}
                    rows={2}
                    style={{
                        flex: 1,
                        resize: "vertical",
                        padding: "10px",
                        color: "#111936"
                    }}
                />

                <button
                    type="button"
                    onClick={sendMessage}
                    disabled={sending || !text.trim()}
                    className="gold-btn large"
                >
                    {sending ? ui.sendingButton : ui.sendButton}
                </button>
            </div>
        </main>
    );
}

async function markMessageAsRead(messageId) {
    if (!messageId) {
        return false;
    }
    // First, try the RPC if it exists (some projects use an RPC to handle RLS)
    try {
        const rpcRes = await supabase.rpc(
            "mark_message_as_read",
            {
                p_message_id: messageId
            }
        );

        if (rpcRes && rpcRes.error) {
            console.warn(
                "mark_message_as_read RPC failed, will fallback to direct update:",
                rpcRes.error
            );
        } else if (rpcRes && !rpcRes.error) {
            // RPC succeeded
            return true;
        }
    } catch (rpcErr) {
        console.warn(
            "mark_message_as_read RPC threw exception, will fallback to direct update:",
            rpcErr
        );
    }

    // Fallback: try updating the row directly. This will surface any permission
    // or policy-related errors in the client logs.
    try {
        const { data, error } = await supabase
            .from("messages")
            .update({ is_read: true })
            .eq("message_id", messageId);

        if (error) {
            console.error(
                "Direct mark as read error:",
                error
            );

            return false;
        }

        console.log(
            "Marked message as read via direct update:",
            data
        );

        return true;
    } catch (err) {
        console.error(
            "Direct mark as read exception:",
            err
        );

        return false;
    }
}
