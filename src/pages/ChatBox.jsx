import { useState, useRef, useEffect, act } from "react";
import SockJS from "sockjs-client/dist/sockjs";
import { Client } from "@stomp/stompjs"
import { awsApi, baseUrl, chatApi, teamApi, userApi } from "../services/api";
import FileUpload from "./FileUpload";
import EmojiPicker from "emoji-picker-react";
import SummaryModal from "../components/SummaryModal";

export default function ChatBox() {
    const [activeProject, setActiveProject] = useState(
        Number(localStorage.getItem("activeProject")) || null
    );

    const [activeChat, setActiveChat] = useState(
        Number(localStorage.getItem("activeChat")) || localStorage.getItem("activeTeam")
    );

    const [showEmoji, setShowEmoji] = useState(false);

    const [isChatMinimized, setIsChatMinimized] = useState(false);
    const isChatMinimizedRef = useRef(isChatMinimized);

    // 2. Keep the ref in sync whenever isChatMinimized updates
    useEffect(() => {
        isChatMinimizedRef.current = isChatMinimized;
    }, [isChatMinimized]);
    const [isOpenFileUpload, setIsOpenFileUpload] = useState(false);

    const [stompClient, setStompClient] = useState(null);
    const [connected, setConnected] = useState(false);

    const [teams, setTeams] = useState(null);

    const [messageInput, setMessageInput] = useState("");
    const [fileNameLinkInput, setFileNameLinkInput] = useState("");
    const messageEndRef = useRef(null);
    const [username, setUsername] = useState("")

    const [oldMessages, setOldMessages] = useState({});
    const [messages, setMessages] = useState([]);

    const [shouldScroll, setShouldScroll] = useState(false);
    const [openSumChat, setOpenSumChat] = useState(false);

    const [unreadCounts, setUnreadCounts] = useState({});

    const handleUploadCompleted = (data) => {
        if (stompClient && data.trim() !== "") { // check connection and message input 

            stompClient.publish({
                destination: "/app/chat.sendMessage",
                body: JSON.stringify({ teamId: activeChat, sender: username, content: data.split('/').pop(), type: "FILE" })
            })
        }
        setMessageInput(""); // reset message input
        setShouldScroll(true);
    }
    const handleGetFile = async (data) => {
        const response = await awsApi.getPresignedObject(activeProject + "/" + activeChat + "/" + data);
        //console.log(response);
        window.open(response.data);
    }

    const onEmojiClick = (emojiObject) => {
        setMessageInput((prevMsg) => prevMsg + emojiObject.emoji);
        setShowEmoji(false); // Close picker after selection (optional)
    };

    const fetchTeams = async () => {
        try {
            const response = await teamApi.getAllTeam(activeProject);
            //console.log(response.data);
            getUnread(response.data);
            setTeams(response.data);
            if (activeChat !== null) {
                const foundChat = response.data.find(chat => chat.teamId === activeChat);
                if (foundChat == null) {
                    setActiveChat(response.data[0].teamId);
                }
            } else {
                setActiveChat(response.data[0].teamId);
            }
        } catch (error) {
            console.error("Failed to fetch teams:", error);
        }
    }


    const activeChatRef = useRef(activeChat);

    // 1. Keep ref in sync and reset unread count when the user opens a chat
    useEffect(() => {
        activeChatRef.current = activeChat;

        if (activeChat) {
            localStorage.setItem("activeChat", activeChat);
            fetchMessages(activeChat);

            setUnreadCounts(prev => ({
                ...prev,
                [activeChat]: 0,
            }));
        }
    }, [activeChat]);

    const fetchMessages = async (activeChat) => {
        try {
            const response = await chatApi.getOldMessages(activeChat);
            //console.log(response.data)
            setOldMessages(prev => ({
                ...prev,
                [activeChat]: response.data
            }));
        } catch (error) {
            console.error("Failed to fetch messages:", error);
        }
    };

    // 2. Append message and increment unread count if chat is in the background
    function onMessage(chatId, msg) {
        setOldMessages(prev => ({
            ...prev,
            [chatId]: [...(prev[chatId] || []), msg],
        }));
        //console.log(isChatMinimizedRef);
        // Optional: add `&& msg.senderId !== currentUserId` your own not count
        if (isChatMinimizedRef.current == true) {
            setUnreadCounts(prev => ({
                ...prev,
                [chatId]: (prev[chatId] || 0) + 1,
            }));
        } else {
            if (String(chatId) !== String(activeChatRef.current)) {
                setUnreadCounts(prev => ({
                    ...prev,
                    [chatId]: (prev[chatId] || 0) + 1,
                }));
            }
        }
    }

    useEffect(() => {
        if (!activeProject) return;
        if (!teams) return;

        const client = new Client({
            webSocketFactory: () => new SockJS(baseUrl + '/ws'),
            reconnectDelay: 5000,
            connectHeaders: {
                Authorization: `Bearer ${localStorage.getItem('atk')}`,
            },
            onConnect: () => {
                setConnected(true);
                teams.forEach(team => {
                    client.subscribe(`/topic/team/${String(team.teamId)}`, (msg) => {
                        const payload = JSON.parse(msg.body);
                        //setOldMessages((prev) => [...prev,payload]); // new prev with new payload
                        //console.log(payload);
                        onMessage(team.teamId, payload);
                    })
                })
            },
            onWebSocketClose: () => setConnected(false),
        });

        client.activate();
        setStompClient(client);

        return () => {
            client.deactivate(); // closes the socket and removes the subscription
        };
    }, [teams]);

    const emailFetch = async () => {
        try {
            const response = await userApi.getUser();
            setUsername(response.data.email);
        } catch (error) {
            console.error("Failed to fetch user", error);
        }
    }

    const getUnread = async (teams) => {
        try {
            const teamIds = teams.map(team => team.teamId);
            const response = await chatApi.getUnreadChatCount(teamIds);
            setUnreadCounts(response.data);
            //console.log(response.data);
        } catch (error) {
            console.error("Failed to fetch unread", error);
        }
    }

    const totalUnread = Object.values(unreadCounts || {}).reduce(
        (sum, count) => sum + (Number(count) || 0),
        0
    );

    const markAsRead = async (teamId) => {
        try {
            const response = await chatApi.markAsRead(teamId);
            //console.log(response.data);
        } catch (error) {
            console.error("Failed to fetch unread", error);
        }
    }
    const handleMarkAsRead = async (chatId) => {
        if (!chatId) return;

        const currentUnread = Number(unreadCounts?.[String(chatId)]) || 0;

        if (currentUnread > 0) {
            //console.log("mark as read");
            setUnreadCounts(prev => ({
                ...prev,
                [chatId]: 0,
            }));
            await markAsRead(chatId);
        }
    };

    useEffect(() => {
        messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [oldMessages, isChatMinimized, activeChat]);

    useEffect(() => {

        // run once
        emailFetch();
        if(activeProject){
            fetchTeams();
        }

        setShouldScroll(true);
    }, []);

    const sendMessage = () => {
        handleMarkAsRead(activeChat);
        if (stompClient && messageInput.trim() !== "") { // check connection and message input 

            stompClient.publish({
                destination: "/app/chat.sendMessage",
                body: JSON.stringify({ teamId: activeChat, sender: username, content: messageInput, type: "CHAT" })
            })
        }
        setMessageInput(""); // reset message input
        setShouldScroll(true);
    }

    return (
        <>
            <SummaryModal isOpen={openSumChat} onClose={() => setOpenSumChat(false)} data={oldMessages[activeChat]}></SummaryModal>
            {isChatMinimized && (
                <div
                    onClick={() => setIsChatMinimized(false)}
                    className="flex fixed bottom-5 right-8 z-10 bg-blue-500 w-20 h-20 justify-center
            items-center rounded-full text-white text-4xl shadow-lg
            cursor-pointer transition-all duration-200
            hover:bg-blue-600 hover:scale-110"
                >
                    <i className="fa-regular fa-comment-dots"></i>

                    {totalUnread > 0 && (
                        <span
                            className="absolute -top-1 -right-1 flex items-center justify-center 
                    min-w-[1.75rem] h-7 px-1.5 text-sm font-bold text-white 
                    bg-red-500 rounded-full border-2 border-white shadow"
                        >
                            {totalUnread > 99 ? '99+' : totalUnread}
                        </span>
                    )}
                </div>
            )}
            {isOpenFileUpload && (<FileUpload closeFileUpload={() => setIsOpenFileUpload(false)} onUploaded={handleUploadCompleted}></FileUpload>)}
            {!isChatMinimized && <div className="flex fixed bottom-5 right-8 z-10 border rounded-lg bg-white/20 backdrop-blur">
                <div className="w-50 border-r flex flex-col">
                    <div className="flex p-4 items-center bg-blue-500 h-10 rounded-tl-lg">Chat Message</div>
                    {teams?.map((team) => {
                        const unread = unreadCounts[team.teamId] || 0;

                        return (
                            <div
                                key={team.teamId}
                                onClick={() => { setActiveChat(team.teamId); markAsRead(team.teamId) }}
                                className={`flex justify-between p-4 items-center border-b cursor-pointer ${String(activeChat) === String(team.teamId)
                                    ? "bg-blue-100 border-l-4 border-l-blue-500" // Active Style
                                    : "hover:bg-gray-50"                         // Inactive (default) Style
                                    }`}
                            >
                                <span>{team.teamName}</span>
                                {unread > 0 && <span className="bg-red-400 rounded-lg px-2">{unread}</span>}
                            </div>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => { setOpenSumChat(true); }}
                        className="m-3 p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer"
                    >
                        Chat Summarize
                    </button>
                </div>
                <div className="flex flex-col h-100 max-w-2xl">
                    <div className="flex bg-blue-500 h-10 rounded-tr-lg justify-end items-center p-4">
                        <span onClick={() => setIsChatMinimized(true)} className="cursor-pointer">
                            <i className="fa-solid fa-xmark text-gray-500 hover:text-red-500"></i>
                        </span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {(oldMessages[activeChat] || []).map((oldMsg, i) => {
                            const safeSender = oldMsg?.sender || "Unknown";
                            return (

                                <div key={i} className={`flex ${oldMsg.sender === username ? 'justify-end' : 'justify-start'}`}>
                                    <div className="flex flex-col">
                                        {oldMsg.sender !== username && (
                                            <div className="text-xs font-semibold mb-1 text-left">{safeSender}</div>
                                        )}
                                        <div className={`max-w rounded-2xl px-4 py-2 ${oldMsg.sender === username
                                            ? 'bg-blue-500 text-white rounded-br-none'
                                            : 'bg-gray-200 text-gray-800 rounded-bl-none'
                                            }`}>
                                            <div>
                                                {oldMsg.type === "FILE" ? (
                                                    <button
                                                        onClick={() => { handleGetFile(oldMsg.content) }}
                                                        className="inline-flex items-center text-blue-600 hover:text-blue-800 underline underline-offset-4 decoration-blue-500 font-medium transition-colors"
                                                    >
                                                        {oldMsg.content}
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-800">{oldMsg.content}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}


                        <div ref={messageEndRef}></div>
                    </div>

                    <div className="border-t p-4">
                        <div className="justify-center items-center flex space-x-2">
                            <button onClick={() => setIsOpenFileUpload(true)}
                                className="text-2xl hover:bg-gray-100 p-2 rounded"
                            >
                                <i className="fa-solid fa-image"></i>
                            </button>

                            <button
                                onClick={() => { setShowEmoji(!showEmoji) }}
                                className="text-2xl hover:bg-gray-100 p-2 rounded"
                            >
                                <i className="fa-solid fa-face-smile"></i>
                            </button>
                            <input
                                type="text"
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                                placeholder="Type a message..."
                                className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                onClick={() => {sendMessage()}}
                                className="bg-blue-500 text-white px-6 py-2 rounded-full hover:bg-blue-600 transition"
                            >
                                Send
                            </button>
                            {showEmoji && (
                                <div className="absolute bottom-20 left-0 z-100 shadow-xl border rounded-xl">
                                    <EmojiPicker onEmojiClick={onEmojiClick} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>}
        </>
    )
}
