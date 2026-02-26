import { useEffect, useState } from "react";
import { useFriendStore } from "../store/useFriendStore";
import { useAuthStore } from "../store/authStore";
import {
    Users,
    UserCheck,
    UserPlus,
    UserX,
    Clock,
    Search,
    Bell,
    GraduationCap,
    Briefcase,
    Shield,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useChatStore } from "../store/useChatStore";
import ChatPage from "./ChatPage";

// Role badge config
const roleBadge = {
    student: { label: "Student", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300", icon: GraduationCap },
    alumni: { label: "Alumni", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300", icon: Briefcase },
    admin: { label: "Admin", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300", icon: Shield },
    officer: { label: "Officer", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300", icon: Shield },
};

const NetworkPage = () => {
    const { users, incomingRequests, isLoading, getAllUsers, getMyRequests, sendRequest, acceptRequest, rejectRequest, cancelRequest } = useFriendStore();
    const { authUser } = useAuthStore();
    const navigate = useNavigate();
    const { friends, getFriends, selectFriend, getMessages, clearUnread } = useChatStore();

    const [activeTab, setActiveTab] = useState("discover");
    const [search, setSearch] = useState("");
    const [filterRole, setFilterRole] = useState("all");
    const [showChatModal, setShowChatModal] = useState(false);

    useEffect(() => {
        getAllUsers();
        getMyRequests();
        getFriends();
    }, [getAllUsers, getMyRequests, getFriends]);

    const filteredUsers = users.filter((u) => {
        const matchesSearch =
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase()) ||
            (u.department || "").toLowerCase().includes(search.toLowerCase());
        const matchesRole = filterRole === "all" || u.role === filterRole;
        return matchesSearch && matchesRole;
    });

    const getActionButton = (user) => {
        const { requestStatus, requestId, direction, _id } = user;

        if (requestStatus === "accepted") {
            return (
                <span className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 cursor-default select-none">
                    <UserCheck size={16} /> Friends
                </span>
            );
        }

        if (requestStatus === "pending" && direction === "sent") {
            return (
                <button
                    onClick={() => cancelRequest(requestId, _id)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-900/30 dark:hover:text-red-300 transition group"
                    title="Cancel request"
                >
                    <Clock size={16} className="group-hover:hidden" />
                    <UserX size={16} className="hidden group-hover:block" />
                    <span className="group-hover:hidden">Pending</span>
                    <span className="hidden group-hover:inline">Cancel</span>
                </button>
            );
        }

        if (requestStatus === "pending" && direction === "received") {
            return (
                <div className="flex gap-2">
                    <button
                        onClick={() => acceptRequest(requestId, _id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition"
                    >
                        <UserCheck size={15} /> Accept
                    </button>
                    <button
                        onClick={() => rejectRequest(requestId, _id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-red-100 hover:text-red-600 transition"
                    >
                        <UserX size={15} /> Reject
                    </button>
                </div>
            );
        }

        return (
            <button
                onClick={() => sendRequest(_id)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition"
            >
                <UserPlus size={16} /> Connect
            </button>
        );
    };

    const getInitials = (name) =>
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
    const getColor = (id) =>
        avatarColors[(id?.charCodeAt(0) || 0) % avatarColors.length];

    const formatTime = (dateStr) => {
        if (!dateStr) return "";
        const d = new Date(dateStr);
        return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Users size={26} className="text-blue-600" /> My Network
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Connect with classmates, seniors, and alumni
                </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
                <button
                    onClick={() => setActiveTab("discover")}
                    className={`px-5 py-2 rounded-lg text-sm font-medium transition ${activeTab === "discover"
                            ? "bg-white dark:bg-gray-700 text-blue-600 shadow"
                            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                        }`}
                >
                    Discover People
                </button>
                <button
                    onClick={() => setActiveTab("requests")}
                    className={`px-5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${activeTab === "requests"
                            ? "bg-white dark:bg-gray-700 text-blue-600 shadow"
                            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                        }`}
                >
                    <Bell size={14} />
                    Pending Requests
                    {incomingRequests.length > 0 && (
                        <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {incomingRequests.length}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("messages")}
                    className={`px-5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${activeTab === "messages"
                            ? "bg-white dark:bg-gray-700 text-blue-600 shadow"
                            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                        }`}
                >
                    <Users size={14} />
                    Messages
                    {friends?.length > 0 && (
                        <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {friends.length}
                        </span>
                    )}
                </button>
            </div>

            {/* DISCOVER TAB */}
            {activeTab === "discover" && (
                <div className="space-y-4">
                    {/* Search & Filter */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                placeholder="Search by name, email or department…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-9 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                            />
                        </div>
                        <select
                            value={filterRole}
                            onChange={(e) => setFilterRole(e.target.value)}
                            className="px-4 py-2.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                        >
                            <option value="all">All Roles</option>
                            <option value="student">Students</option>
                            <option value="alumni">Alumni</option>
                            <option value="officer">Officers</option>
                        </select>
                    </div>

                    {/* User Grid */}
                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => (
                                <div
                                    key={i}
                                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 animate-pulse space-y-3"
                                >
                                    <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-700 mx-auto" />
                                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto" />
                                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto" />
                                </div>
                            ))}
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="text-center py-16 text-gray-400">
                            <Users size={40} className="mx-auto mb-3 opacity-40" />
                            <p>No users found.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredUsers.map((user) => {
                                const badge = roleBadge[user.role] || roleBadge.student;
                                const BadgeIcon = badge.icon;
                                return (
                                    <div
                                        key={user._id}
                                        className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col items-center text-center gap-3"
                                    >
                                        {/* Avatar */}
                                        <div
                                            className={`w-14 h-14 rounded-full bg-gradient-to-br ${getColor(
                                                user._id
                                            )} flex items-center justify-center text-white font-bold text-lg shadow`}
                                        >
                                            {getInitials(user.name)}
                                        </div>

                                        {/* Info */}
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                                {user.name}
                                            </h3>
                                            {user.department && (
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                    {user.department}
                                                </p>
                                            )}
                                            {user.gradYear && (
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    Class of {user.gradYear}
                                                </p>
                                            )}
                                        </div>

                                        {/* Role Badge */}
                                        <span
                                            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}
                                        >
                                            <BadgeIcon size={12} />
                                            {badge.label}
                                        </span>

                                        {/* Action */}
                                        {getActionButton(user)}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* PENDING REQUESTS TAB */}
            {activeTab === "requests" && (
                <div className="space-y-3">
                    {incomingRequests.length === 0 ? (
                        <div className="text-center py-16 text-gray-400">
                            <Bell size={40} className="mx-auto mb-3 opacity-40" />
                            <p>No pending requests at the moment.</p>
                        </div>
                    ) : (
                        incomingRequests.map((req) => {
                            const badge = roleBadge[req.sender?.role] || roleBadge.student;
                            const BadgeIcon = badge.icon;
                            return (
                                <div
                                    key={req._id}
                                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 flex items-center gap-4 hover:shadow-sm transition"
                                >
                                    {/* Avatar */}
                                    <div
                                        className={`w-12 h-12 rounded-full bg-gradient-to-br ${getColor(
                                            req.sender?._id
                                        )} flex items-center justify-center text-white font-bold text-base shadow flex-shrink-0`}
                                    >
                                        {getInitials(req.sender?.name || "?")}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-gray-900 dark:text-white truncate">
                                            {req.sender?.name}
                                        </p>
                                        <span
                                            className={`flex items-center gap-1 text-xs font-medium ${badge.color} w-fit px-2 py-0.5 rounded-full mt-1`}
                                        >
                                            <BadgeIcon size={11} />
                                            {badge.label}
                                        </span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2 flex-shrink-0">
                                        <button
                                            onClick={() => acceptRequest(req._id, req.sender?._id)}
                                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition"
                                        >
                                            <UserCheck size={15} /> Accept
                                        </button>
                                        <button
                                            onClick={() => rejectRequest(req._id, req.sender?._id)}
                                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition"
                                        >
                                            <UserX size={15} /> Reject
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* MESSAGES TAB */}
            {activeTab === "messages" && (
                <div>
                    <div className="mb-3">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <Users size={18} className="text-blue-600" /> Messages
                        </h2>
                        <p className="text-xs text-gray-400 mt-1">{friends?.length || 0} friend{(friends?.length || 0) !== 1 ? "s" : ""}</p>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="h-80 overflow-y-auto">
                            {(!friends || friends.length === 0) && (
                                <div className="text-center py-8 text-gray-400">
                                    <Users size={36} className="mx-auto mb-3 opacity-40" />
                                    <p>No friends yet. Accept connections to start chatting.</p>
                                </div>
                            )}

                            {friends?.map((f) => (
                                <button
                                    key={f._id}
                                    onClick={async () => {
                                                selectFriend(f);
                                                clearUnread(f._id);
                                                await getMessages(f._id);
                                                setShowChatModal(true);
                                            }}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/40 text-left border-b last:border-b-0"
                                >
                                    <div className="relative flex-shrink-0">
                                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getColor(f._id)} flex items-center justify-center text-white font-bold text-sm`}>{getInitials(f.name)}</div>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{f.name}</p>
                                            <span className="text-xs text-gray-400 ml-2">{formatTime(f.lastMessage?.createdAt)}</span>
                                        </div>
                                        <p className="text-xs text-gray-400 truncate mt-0.5">{f.lastMessage ? (f.lastMessage.sender === authUser._id ? "You: " : "") + f.lastMessage.content : "No messages yet"}</p>
                                    </div>

                                    {f.unreadCount > 0 && (
                                        <div className="flex-shrink-0 ml-2">
                                            <span className="bg-blue-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">{f.unreadCount > 9 ? "9+" : f.unreadCount}</span>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        {showChatModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setShowChatModal(false)} />
                    <div className="relative w-[92%] h-[88%]">
                        <div className="absolute right-3 top-3 z-50">
                            <button
                                onClick={() => setShowChatModal(false)}
                                className="bg-white dark:bg-gray-800 p-2 rounded-full shadow"
                                aria-label="Close chat"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="w-full h-full bg-transparent rounded-2xl overflow-hidden">
                            <ChatPage embedded={true} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NetworkPage;
