import React, { use, useEffect, useRef, useState } from "react";
import {
    CRow,
    CCol,
    CCard,
    CCardBody,
    CListGroup,
    CListGroupItem,
    CAvatar,
    CInputGroup,
    CFormInput,
    CButton,
    CBadge
} from "@coreui/react";
import { getApiData, getSecureApiData, postApiData } from "../../services/api";
import { io } from "socket.io-client";
import { base_url } from "../../baseUrl";
import { toast } from "react-toastify";
import './chat.css'
import Loader from "../../layout/loader";
import { useSelector } from "react-redux";
const socket = io(base_url)
function Conversation() {
    const [selectedUser, setSelectedUser] = useState(null);
    const [message, setMessage] = useState('')
    const [conversations, setConversations] = useState([])
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [loading, setLoading] = useState(false)
    const [chats, setChats] = useState([])
    const [inputMessage, setInputMessage] = useState('')
    const [inputFile, setInputFile] = useState()
    const {adminData}=useSelector((state)=>state.admin)

    async function fetchConversations() {
        setLoading(true)
        try {
            const res = await getSecureApiData(`conversation?page=${currentPage}`)
            if (res.success) {
                setConversations(res.data)
                setTotalPages(res.totalPages)
                setCurrentPage(res.currentPage)
            }
        } catch (error) {

        }finally{
            setLoading(false)
        }
    }
    useEffect(() => {
        fetchConversations()
        // getAdminDetail()
    }, [])
    async function fetchUserChats() {
        setLoading(true)
        try {
            const res = await getSecureApiData(`chats/${selectedUser?._id?._id}`)
            if (res.success) {
                setChats(res.data)
            }
        } catch (error) {

        }finally{
            setLoading(false)
        }
    }
    useEffect(() => {
        if (selectedUser) {
            fetchUserChats()
        }
    }, [selectedUser])
    // Dummy Data (replace with API data)
    const dummyConversations = [
        {
            _id: "1",
            user: {
                nickName: "John Doe",
                email: "john@mail.com",
                photo: "https://i.pravatar.cc/40?img=1"
            },
            lastMessage: "Hello Admin",
            unread: 2
        },
        {
            _id: "2",
            user: {
                nickName: "Alex",
                email: "alex@mail.com",
                photo: "https://i.pravatar.cc/40?img=2"
            },
            lastMessage: "Need help",
            unread: 0
        }
    ];

    const messages = [
        { sender: "user", message: "Hello Admin" },
        { sender: "admin", message: "Hello, how can I help?" }
    ];
    useEffect(() => {
        if (!adminData?._id) return;

        socket.emit("register", {
            userId: adminData._id,
            role: "admin"
        });

    }, [adminData]);
    useEffect(() => {

        const handleReceive = (data) => {
            // data = { userId, message, sender }

            // Only update chat if current selected user matches
            if (data.userId === selectedUser?._id?._id) {
                setChats(prev => [...prev, data]);
            }

            // OPTIONAL: update conversation list here
        };

        socket.on("receive-message", handleReceive);

        return () => {
            socket.off("receive-message", handleReceive);
        };

    }, [selectedUser]);
    const sendAdminMessage = async () => {
        if (!inputMessage.trim() && !inputFile) return;

        let fileUrl = null;
        let fileType = null;

        // Upload file if exists
        if (inputFile) {
            const formData = new FormData();
            formData.append("file", inputFile);

            const res = await postApiData("upload-chat-file", formData);

            if (res.success) {
                fileUrl = res.fileUrl;
                fileType = inputFile.type;
            }
        }

        const tempMessage = {
            sender: "admin",
            message: inputMessage,
            fileUrl,
            fileType,
            createdAt: new Date()
        };

        // Instant UI update
        setChats(prev => [...prev, tempMessage]);

        socket.emit("admin-message", {
            userId: selectedUser?._id?._id,
            message: inputMessage,
            fileUrl,
            fileType
        });

        setInputMessage("");
        setInputFile(null);
    };

    

    const chatRef = useRef(null);

    useEffect(() => {
        chatRef.current?.scrollTo({
            top: chatRef.current.scrollHeight,
            behavior: "smooth"
        });
    }, [chats]);
    return (
        <>
        {loading?<Loader/>
        :<CRow style={{ height: "80vh" }}>
            {/* LEFT SIDE - Conversations */}
            <CCol md={4}>
                <CCard className="h-100">
                    <CCardBody className="p-0">
                        <div className="p-3 border-bottom fw-bold">
                            Conversations
                        </div>

                        <CListGroup flush>
                            {conversations.map((conv) => (
                                <CListGroupItem
                                    key={conv._id}
                                    onClick={() => setSelectedUser(conv)}
                                    className="d-flex justify-content-between align-items-center"
                                    style={{ cursor: "pointer" }}
                                    active={selectedUser?._id === conv._id}
                                >
                                    <div className="d-flex align-items-center gap-2">
                                        <CAvatar src={`${base_url}/${conv?._id?.photo}`} size="md" />
                                        <div>
                                            <div className="fw-semibold">
                                                {conv?._id?.nickName}
                                            </div>
                                            <small className="text-medium-emphasis">
                                                {conv?.lastMessage}
                                            </small>
                                        </div>
                                    </div>

                                    {conv?.unread > 0 && (
                                        <CBadge color="danger" shape="rounded-pill">
                                            {conv?.unread}
                                        </CBadge>
                                    )}
                                </CListGroupItem>
                            ))}
                        </CListGroup>
                    </CCardBody>
                </CCard>
            </CCol>

            {/* RIGHT SIDE - Messages */}
            {/* RIGHT SIDE - Messages */}
            <CCol md={8}>
                <CCard className="h-100 d-flex flex-column">
                    <CCardBody className="d-flex flex-column p-0">

                        {/* Chat Header */}
                        <div className="border-bottom p-3 fw-bold">
                            {selectedUser
                                ? selectedUser?._id?.nickName
                                : "Select a conversation"}
                        </div>

                        {/* Scroll Area */}
                        <div
                            ref={chatRef}
                            className="chat-scroll-area p-3"
                        >
                            {selectedUser &&
                                chats.map((msg, index) => (
                                    <div
                                        key={msg._id || index}
                                        className={`d-flex mb-2 ${msg.sender === "admin"
                                            ? "justify-content-end"
                                            : "justify-content-start"
                                            }`}
                                    >
                                        <div
                                            className={`p-2 rounded ${msg.sender === "admin"
                                                ? "bg-primary text-white"
                                                : "bg-primary"
                                                }`}
                                            style={{ maxWidth: "70%" }}
                                        >
                                            {msg.message && <div>{msg.message}</div>}

                                            {msg.fileUrl && (
                                                <div className="mt-2">
                                                    {msg.fileType?.startsWith("image") ? (
                                                        <img
                                                            src={`${base_url}${msg.fileUrl}`}
                                                            alt="chat-file"
                                                            style={{
                                                                maxWidth: "200px",
                                                                borderRadius: "8px"
                                                            }}
                                                        />
                                                    ) : (
                                                        <a
                                                            href={`${base_url}${msg.fileUrl}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            📄 Download File
                                                        </a>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                        </div>

                        {/* Input Area */}
                        {selectedUser && (
                            <div className="border-top p-3">
                                <CInputGroup>
                                    <input
                                        type="file"
                                        hidden
                                        id="adminFileInput"
                                        onChange={(e) => setInputFile(e.target.files[0])}
                                    />

                                    <CButton
                                        color="light"
                                        onClick={() =>
                                            document.getElementById("adminFileInput")?.click()
                                        }
                                    >
                                        📎
                                    </CButton>

                                    <CFormInput
                                        placeholder="Type a message..."
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyDown={(e) =>
                                            e.key === "Enter" && sendAdminMessage()
                                        }
                                    />

                                    <CButton
                                        color="primary"
                                        onClick={sendAdminMessage}
                                        disabled={!inputMessage.trim() && !inputFile}
                                    >
                                        Send
                                    </CButton>
                                </CInputGroup>
                            </div>
                        )}
                    </CCardBody>
                </CCard>
            </CCol>
        </CRow>}
        </>
    );
}

export default Conversation;