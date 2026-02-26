import { useEffect, useRef, useState, useCallback } from "react";
import { useChatStore } from "../store/useChatStore";
import { useSocketStore } from "../store/useSocketStore";
import { useAuthStore } from "../store/authStore";
import {
    Send,
    MessageCircle,
    ArrowLeft,
    Circle,
    Loader2,
    Users,
} from "lucide-react";

// ── Helpers ─────────────────────────────────────────────────────────────
const getInitials = (name = "") =>
    name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

const avatarColors = [
    "from-violet-500 to-indigo-500",
    "from-pink-500 to-rose-500",
    "from-emerald-500 to-teal-500",
    "from-amber-500 to-orange-500",
    "from-cyan-500 to-blue-500",
];
const getColor = (id = "") =>
    avatarColors[(id.charCodeAt(0) || 0) % avatarColors.length];

const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const formatDay = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
};

// ── ChatPage Component ───────────────────────────────────────────────────
// Accept `embedded` prop so the component can be rendered inside a modal
const ChatPage = ({ embedded = false }) => {
    const { authUser } = useAuthStore();
    const {
        friends,
        messages,
        selectedFriend,
        isLoadingFriends,
        isLoadingMessages,
        getFriends,
        getMessages,
        selectFriend,
        clearUnread,
    } = useChatStore();

    const { socket, onlineUsers, emitMessage, emitTyping, emitStopTyping,
        listenTyping, removeTypingListeners } = useSocketStore();

    const [text, setText] = useState("");
    const [isTyping, setIsTyping] = useState(false); // peer is typing
    const [showSidebar, setShowSidebar] = useState(true); // mobile toggle
    const typingTimeout = useRef(null);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    // Load friends on mount
    useEffect(() => {
        getFriends();
    }, [getFriends]);

    // Set up typing listeners
    useEffect(() => {
        listenTyping(
            ({ senderId }) => {
                if (senderId === selectedFriend?._id) setIsTyping(true);
            },
            ({ senderId }) => {
                if (senderId === selectedFriend?._id) setIsTyping(false);
            }
        );
        return () => removeTypingListeners();
    }, [selectedFriend, listenTyping, removeTypingListeners]);

    // Scroll to bottom on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const openChat = useCallback(
        (friend) => {
            selectFriend(friend);
            clearUnread(friend._id);
            getMessages(friend._id);
            setShowSidebar(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        },
        [selectFriend, clearUnread, getMessages]
    );

    const handleSend = () => {
        const trimmed = text.trim();
        if (!trimmed || !selectedFriend) return;
        emitMessage(selectedFriend._id, trimmed);
        setText("");
        emitStopTyping(selectedFriend._id);
        if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleInput = (e) => {
        setText(e.target.value);
        if (!selectedFriend) return;
        emitTyping(selectedFriend._id);
        if (typingTimeout.current) clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => {
            emitStopTyping(selectedFriend._id);
        }, 1500);
    };

    // Group messages by date
    const groupedMessages = messages.reduce((groups, msg) => {
        const day = formatDay(msg.createdAt);
        if (!groups[day]) groups[day] = [];
        groups[day].push(msg);
        return groups;
    }, {});

    const isOnline = (userId) => onlineUsers.includes(userId);

    return (
        <div className={`flex ${embedded ? "h-full" : "h-[calc(100vh-5rem)]"} bg-gray-50 dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm`}>

            {/* ── SIDEBAR ─────────────────────────────────────────────── */}
            <div
                className={`${showSidebar ? "flex" : "hidden md:flex"
                    } flex-col w-full md:w-80 xl:w-96 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-shrink-0`}
            >
                {/* Sidebar Header */}
                <div className="p-5 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <MessageCircle size={22} className="text-blue-600" /> Messages
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {friends.length} friend{friends.length !== 1 ? "s" : ""}
                    </p>
                </div>

                {/* Friends List */}
                <div className="flex-1 overflow-y-auto">
                    {isLoadingFriends ? (
                        <div className="flex items-center justify-center h-32">
                            <Loader2 className="animate-spin text-blue-600" />
                        </div>
                    ) : friends.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 p-6 text-center">
                            <Users size={40} className="mb-3 opacity-40" />
                            <p className="font-medium">No friends yet</p>
                            <p className="text-sm mt-1">Connect with people on the Network page to start chatting.</p>
                        </div>
                    ) : (
                        friends.map((friend) => {
                            const isSelected = selectedFriend?._id === friend._id;
                            const online = isOnline(friend._id);
                            return (
                                <button
                                    key={friend._id}
                                    onClick={() => openChat(friend)}
                                    className={`w-full flex items-center gap-3 p-4 transition hover:bg-gray-50 dark:hover:bg-gray-700/50 text-left ${isSelected
                                            ? "bg-blue-50 dark:bg-blue-900/20 border-r-2 border-blue-600"
                                            : ""
                                        }`}
                                >
                                    {/* Avatar with online dot */}
                                    <div className="relative flex-shrink-0">
                                        <div
                                            className={`w-11 h-11 rounded-full bg-gradient-to-br ${getColor(
                                                friend._id
                                            )} flex items-center justify-center text-white font-bold text-sm`}
                                        >
                                            {getInitials(friend.name)}
                                        </div>
                                        {online && (
                                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
                                        )}
                                    </div>

                                    {/* Name + last message */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center">
                                            <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                                {friend.name}
                                            </p>
                                            {friend.lastMessage && (
                                                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                                                    {formatTime(friend.lastMessage.createdAt)}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                                            {friend.lastMessage
                                                ? (friend.lastMessage.sender === authUser._id ? "You: " : "") +
                                                friend.lastMessage.content
                                                : "Start a conversation"}
                                        </p>
                                    </div>

                                    {/* Unread badge */}
                                    {friend.unreadCount > 0 && (
                                        <span className="flex-shrink-0 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                            {friend.unreadCount > 9 ? "9+" : friend.unreadCount}
                                        </span>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
            </div>

            {/* ── CHAT WINDOW ─────────────────────────────────────────── */}
            <div
                className={`${!showSidebar ? "flex" : "hidden md:flex"
                    } flex-1 flex-col min-w-0`}
            >
                {selectedFriend ? (
                    <>
                        {/* Chat Header */}
                        <div className="flex items-center gap-3 px-5 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                            {/* Back button (mobile) */}
                            <button
                                className="md:hidden p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-200"
                                onClick={() => setShowSidebar(true)}
                            >
                                <ArrowLeft size={22} />
                            </button>

                            <div className="relative">
                                <div
                                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${getColor(
                                        selectedFriend._id
                                    )} flex items-center justify-center text-white font-bold text-sm`}
                                >
                                    {getInitials(selectedFriend.name)}
                                </div>
                                {isOnline(selectedFriend._id) && (
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
                                )}
                            </div>

                            <div>
                                <p className="font-semibold text-gray-900 dark:text-white leading-tight">
                                    {selectedFriend.name}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                    {isOnline(selectedFriend._id) ? (
                                        <>
                                            <Circle size={8} className="text-green-500 fill-green-500" /> Online
                                        </>
                                    ) : (
                                        "Offline"
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-1 bg-gray-50 dark:bg-gray-900">
                            {isLoadingMessages ? (
                                <div className="flex items-center justify-center h-full">
                                    <Loader2 className="animate-spin text-blue-600 w-6 h-6" />
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center p-6">
                                    <div className="mb-6">
                                        <MessageCircle size={48} className="opacity-30 text-blue-600" />
                                    </div>
                                    <p className="text-lg font-medium text-gray-700 dark:text-gray-200 mb-4">No messages yet</p>

                                    <div className="flex gap-6 items-center justify-center">
                                        <div className="w-32 h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                                            <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">Start message</span>
                                        </div>
                                        <div className="w-32 h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                                            <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">Start message</span>
                                        </div>
                                        <div className="w-32 h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                                            <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">Start message</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-400 mt-6">Click the text box below to send your first message.</p>
                                </div>
                            ) : (
                                Object.entries(groupedMessages).map(([day, msgs]) => (
                                    <div key={day}>
                                        {/* Day divider */}
                                        <div className="flex items-center gap-3 my-4">
                                            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                                            <span className="text-xs text-gray-400 font-medium px-2">
                                                {day}
                                            </span>
                                            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                                        </div>

                                        {msgs.map((msg, i) => {
                                            const isMine = msg.sender === authUser._id;
                                            const showAvatar =
                                                !isMine &&
                                                (i === 0 || msgs[i - 1].sender !== msg.sender);
                                            return (
                                                <div
                                                    key={msg._id || i}
                                                    className={`flex items-end gap-2 mb-1 ${isMine ? "flex-row-reverse" : "flex-row"
                                                        }`}
                                                >
                                                    {/* Peer avatar (shown once per group) */}
                                                    {!isMine && (
                                                        <div
                                                            className={`w-7 h-7 rounded-full bg-gradient-to-br ${getColor(
                                                                selectedFriend._id
                                                            )} flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ${showAvatar ? "opacity-100" : "opacity-0"
                                                                }`}
                                                        >
                                                            {getInitials(selectedFriend.name)}
                                                        </div>
                                                    )}

                                                    <div
                                                        className={`max-w-[70%] group flex flex-col ${isMine ? "items-end" : "items-start"
                                                            }`}
                                                    >
                                                        <div
                                                            className={`px-4 py-2 rounded-2xl text-sm leading-relaxed break-words ${isMine
                                                                    ? "bg-blue-600 text-white rounded-br-sm"
                                                                    : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-bl-sm"
                                                                }`}
                                                        >
                                                            {msg.content}
                                                        </div>
                                                        <span className="text-[10px] text-gray-400 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {formatTime(msg.createdAt)}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ))
                            )}

                            {/* Typing indicator */}
                            {isTyping && (
                                <div className="flex items-end gap-2">
                                    <div
                                        className={`w-7 h-7 rounded-full bg-gradient-to-br ${getColor(
                                            selectedFriend._id
                                        )} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}
                                    >
                                        {getInitials(selectedFriend.name)}
                                    </div>
                                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                                    </div>
                                </div>
                            )}

                            <div ref={bottomRef} />
                        </div>

                        {/* Input Bar */}
                        <div className="px-5 py-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex gap-3 items-end">
                                <textarea
                                    ref={inputRef}
                                    rows={1}
                                    value={text}
                                    onChange={handleInput}
                                    onKeyDown={handleKeyDown}
                                    placeholder={`Message ${selectedFriend.name}…`}
                                    className="flex-1 resize-none px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition max-h-32 overflow-y-auto leading-relaxed"
                                    style={{ minHeight: "48px" }}
                                    onInput={(e) => {
                                        e.target.style.height = "auto";
                                        e.target.style.height = Math.min(e.target.scrollHeight, 128) + "px";
                                    }}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!text.trim()}
                                    className="flex-shrink-0 w-11 h-11 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl flex items-center justify-center transition active:scale-95"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1 text-right">
                                Enter to send • Shift+Enter for new line
                            </p>
                        </div>
                    </>
                ) : (
                    // Empty state
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-8">
                        <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-5">
                            <MessageCircle size={36} className="text-blue-500" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">
                            Your Messages
                        </h3>
                        <p className="text-sm max-w-xs">
                            Select a friend from the sidebar to start chatting in real time.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatPage;
