import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { connectSocket, disconnectSocket } from "../config/socket.js";
import useMediaDevices from "../hooks/useMediaDevices.js";
import useMatchmaking from "../hooks/useMatchmaking.js";
import useWebRTC from "../hooks/useWebRTC.js";
import useChat from "../hooks/useChat.js";
import LocalVideo from "../components/video/LocalVideo.jsx";
import StrangerVideo from "../components/video/StrangerVideo.jsx";
import VideoControls from "../components/video/VideoControls.jsx";
import ChatPanel from "../components/chat/ChatPanel.jsx";
import SearchingOverlay from "../components/matching/SearchingOverlay.jsx";

const ANTON = { fontFamily: "Anton, Impact, sans-serif" };

const ChatRoom = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    mode = "video",
    interests = [],
    name = "Stranger",
    gender = "Any",
    country = "Any Country",
  } = location.state || {};

  const [socket, setSocket] = useState(null);
  const [chatOpen, setChatOpen] = useState(mode === "text");
  const [newMessages, setNewMessages] = useState(0);
  const joinedRef = useRef(false);

  const { localStream, videoEnabled, audioEnabled, startMedia, stopMedia, toggleVideo, toggleAudio } =
    useMediaDevices();
  const { status, partnerId, isInitiator, partnerInfo, next, stop } = useMatchmaking(socket);
  const { remoteStream, cleanup: cleanupWebRTC } = useWebRTC({ socket, partnerId, isInitiator, localStream });
  const { messages, isPartnerTyping, sendMessage, sendTyping, clearMessages } = useChat(socket);

  // ── Track new messages when chat is closed ──
  const messagesEndIndexRef = useRef(0);

  useEffect(() => {
    if (messages.length === 0) {
      messagesEndIndexRef.current = 0;
      setNewMessages(0);
      return;
    }

    if (chatOpen) {
      setNewMessages(0);
      messagesEndIndexRef.current = messages.length;
    } else {
      const unseenMessages = messages.slice(messagesEndIndexRef.current);
      const newStrangerMessages = unseenMessages.filter((m) => m.sender === "stranger").length;
      setNewMessages(newStrangerMessages);
    }
  }, [messages, chatOpen]);

  // Step 1: Start media on mount
  useEffect(() => {
    if (mode === "video") {
      startMedia({ video: true, audio: true });
    } else {
      startMedia({ video: false, audio: false });
    }
    return () => stopMedia();
  }, []); // eslint-disable-line

  // Step 2: Connect socket on mount
  useEffect(() => {
    const s = connectSocket();
    setSocket(s);
    return () => {
      s.emit("leave-queue");
      s.emit("stop");
      disconnectSocket();
    };
  }, []); // eslint-disable-line

  // Step 3: Join queue ONLY when BOTH socket is connected AND localStream is ready
  useEffect(() => {
    if (!socket || !localStream || joinedRef.current) return;

    const doJoin = () => {
      if (joinedRef.current) return;
      joinedRef.current = true;
      console.log("🚀 Joining queue — socket & media both ready");
      socket.emit("join-queue", { mode, interests, name, gender, country });
    };

    if (socket.connected) {
      doJoin();
    } else {
      socket.on("connect", doJoin);
      return () => socket.off("connect", doJoin);
    }
  }, [socket, localStream]); // eslint-disable-line

  const handleNext = useCallback(() => {
    cleanupWebRTC();
    clearMessages();
    setNewMessages(0);
    messagesEndIndexRef.current = 0;
    joinedRef.current = false;
    next({ mode, interests, name, gender, country });
  }, [cleanupWebRTC, clearMessages, next, mode, interests, name, gender, country]);

  const handleStop = useCallback(() => {
    cleanupWebRTC();
    stop();
    stopMedia();
    disconnectSocket();
    navigate("/");
  }, [cleanupWebRTC, stop, stopMedia, navigate]);

  useEffect(() => {
    if (status === "idle" && partnerId === null) {
      cleanupWebRTC();
      clearMessages();
    }
  }, [status, partnerId, cleanupWebRTC, clearMessages]);

  const isConnected = status === "matched";
  const isSearching = status === "searching";

  const statusBadge = isConnected
    ? { label: "Connected", bg: "bg-[#3FE0B5]", dot: "animate-pulse" }
    : isSearching
    ? { label: "Searching...", bg: "bg-[#c8b6ff]", dot: "animate-pulse" }
    : { label: "Disconnected", bg: "bg-white", dot: "" };

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden flex flex-col bg-[#FF3EA5] text-[#111] selection:bg-[#FFE600]"
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        backgroundImage: "radial-gradient(rgba(17,17,17,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "18px 18px",
      }}
    >
      {isSearching && <SearchingOverlay />}

      {/* Header */}
      <header className="bg-[#111] border-b-4 border-[#111] py-2.5 px-3 md:px-6 z-20 shrink-0">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <h1
              className="text-2xl md:text-3xl uppercase tracking-wide leading-none -rotate-2 bg-[#FFE600] text-[#111] border-[3px] border-[#111] shadow-[3px_3px_0_0_#FF3EA5] px-3 pt-1 pb-0.5 animate-[lm-bob_3s_ease-in-out_infinite]"
              style={ANTON}
            >
              Let'sMeet!
            </h1>

            {isConnected && partnerInfo && (
              <div className="hidden sm:flex items-center gap-2 bg-white text-[#111] border-[3px] border-[#111] px-3 py-1 font-bold uppercase text-xs shadow-[3px_3px_0_0_#FFE600] animate-[lm-pop_0.4s_ease-out]">
                <span>🗣️ {partnerInfo.name || "Stranger"}</span>
                {partnerInfo.gender !== "Any" && <span>• {partnerInfo.gender}</span>}
                {partnerInfo.country !== "Any Country" && <span>• {partnerInfo.country}</span>}
              </div>
            )}
          </div>

          <div
            className={`${statusBadge.bg} text-[#111] border-[3px] border-[#111] px-3 py-1 flex items-center gap-2 shadow-[3px_3px_0_0_#FFE600] font-black uppercase text-xs md:text-sm transition-colors duration-300`}
          >
            <span className={`w-2.5 h-2.5 bg-[#111] rounded-full ${statusBadge.dot}`} />
            <span>{statusBadge.label}</span>
          </div>
        </div>
      </header>

      {/* Video mode */}
      {mode === "video" && (
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 p-3 md:p-5 gap-3 md:gap-5 overflow-hidden">
          <div className="flex-1 flex flex-col min-w-0 gap-3 md:gap-5">
            <div className="flex-1 min-h-0 relative border-4 border-[#111] bg-[#111] shadow-[8px_8px_0_0_#111] overflow-hidden animate-[lm-pop_0.5s_ease-out]">
              <StrangerVideo stream={remoteStream} />
            </div>

            <div className="flex gap-3 md:gap-5 shrink-0" style={{ height: "clamp(120px, 20vh, 200px)" }}>
              <div className="w-32 md:w-48 lg:w-56 shrink-0 border-4 border-[#111] bg-[#111] shadow-[4px_4px_0_0_#111] overflow-hidden -rotate-1 hover:rotate-0 transition-transform duration-300">
                <LocalVideo stream={localStream} videoEnabled={videoEnabled} />
              </div>

              <div className="flex-1 bg-[#FFF7EC] border-4 border-[#111] shadow-[4px_4px_0_0_#111] flex items-center justify-center p-2">
                <VideoControls
                  mode={mode}
                  videoEnabled={videoEnabled}
                  audioEnabled={audioEnabled}
                  onToggleVideo={toggleVideo}
                  onToggleAudio={toggleAudio}
                  onNext={handleNext}
                  onStop={handleStop}
                  onToggleChat={() => {
                    setChatOpen((p) => !p);
                    if (!chatOpen) setNewMessages(0);
                  }}
                  newMessages={newMessages}
                  isConnected={isConnected}
                />
              </div>
            </div>
          </div>

          <div
            className={`transition-all duration-300 ease-out flex flex-col shrink-0 ${
              chatOpen ? "w-full lg:w-[380px] opacity-100" : "w-0 opacity-0 overflow-hidden"
            }`}
          >
            <div className="flex-1 border-4 border-[#111] shadow-[6px_6px_0_0_#111] bg-white w-full min-h-0">
              <ChatPanel
                messages={messages}
                onSendMessage={sendMessage}
                onTyping={sendTyping}
                isPartnerTyping={isPartnerTyping}
                isOpen={chatOpen}
              />
            </div>
          </div>
        </div>
      )}

      {/* Text mode */}
      {mode === "text" && (
        <div className="flex-1 flex flex-col min-h-0 p-3 md:p-5 gap-3 md:gap-5 overflow-hidden">
          <div className="flex-1 min-h-0 w-full max-w-4xl mx-auto border-4 border-[#111] shadow-[8px_8px_0_0_#111] bg-white animate-[lm-pop_0.4s_ease-out]">
            <ChatPanel
              messages={messages}
              onSendMessage={sendMessage}
              onTyping={sendTyping}
              isPartnerTyping={isPartnerTyping}
              isOpen={true}
            />
          </div>

          <div className="shrink-0 p-3 bg-[#FFE600] border-4 border-[#111] shadow-[4px_4px_0_0_#111] flex justify-center max-w-4xl mx-auto w-full">
            <VideoControls
              mode={mode}
              videoEnabled={videoEnabled}
              audioEnabled={audioEnabled}
              onToggleVideo={toggleVideo}
              onToggleAudio={toggleAudio}
              onNext={handleNext}
              onStop={handleStop}
              onToggleChat={() => {}}
              newMessages={0}
              isConnected={isConnected}
            />
          </div>
        </div>
      )}

      <style>{`
        @keyframes lm-pop {
          0% { opacity: 0; transform: scale(0.92) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes lm-bob {
          0%, 100% { transform: rotate(-2deg) translateY(0); }
          50% { transform: rotate(-2deg) translateY(-3px); }
        }
      `}</style>
    </div>
  );
};

export default ChatRoom;