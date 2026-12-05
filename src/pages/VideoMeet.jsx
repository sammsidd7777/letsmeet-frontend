import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { FaVideo, FaVideoSlash } from "react-icons/fa";
import { MdCallEnd, MdScreenShare, MdStopScreenShare } from "react-icons/md";
import { IoMdMic, IoMdMicOff } from "react-icons/io";
import { IoChatboxEllipsesSharp } from "react-icons/io5";
import RemoteVideo from "../components/RemoteVideo.jsx";

const server_url = "https://letsmeet-t85e.onrender.com";

const ANTON = { fontFamily: "Anton, Impact, sans-serif" };

const BG_STYLE = {
  fontFamily: "Inter, system-ui, sans-serif",
  backgroundImage: "radial-gradient(rgba(17,17,17,0.12) 1.5px, transparent 1.5px)",
  backgroundSize: "18px 18px",
};

const connections = {};

const peerConfigConnections = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

// Shared style for round control buttons
const controlClass =
  "w-12 h-12 md:w-14 md:h-14 flex items-center justify-center bg-white text-[#111] border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#111] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer";

export const VideoMeet = () => {
  let socketRef = useRef();
  let socketIdRef = useRef();
  let localVideoRef = useRef();

  let [videoAvailable, setVideoAvailable] = useState(true);
  let [audioAvailable, setAudioAvailable] = useState(true);
  let [screenAvailable, setScreenAvailable] = useState();
  let [video, setVideo] = useState([]);
  let [audio, setAudio] = useState();
  let [screen, setScreen] = useState(false);
  let [messages, setMessages] = useState([]);
  let [message, setMessage] = useState("");
  let [newMessages, setNewMessages] = useState(0);
  let [askForUsername, setAskForUsername] = useState(true);
  let [username, setUsername] = useState("");
  const videoRef = useRef([]);
  let [videos, setVideos] = useState([]);
  let [showModel, setShowModel] = useState(false);
  const [fullScreenId, setFullScreenId] = useState(null);
  const bottomRef = useRef(null);
  const routeTo = useNavigate();

  const getPermissions = async () => {
    try {
      const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
      setVideoAvailable(!!videoPermission);

      const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
      setAudioAvailable(!!audioPermission);

      setScreenAvailable(!!navigator.mediaDevices.getDisplayMedia);

      if (videoAvailable || audioAvailable) {
        const userMediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoAvailable,
          audio: audioAvailable,
        });

        if (userMediaStream) {
          window.localStream = userMediaStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = userMediaStream;
          }
        }
      }
    } catch (error) {
      console.log("Error🚫: ", error);
    }
  };

  useEffect(() => {
    getPermissions();
  }, []); // eslint-disable-line

  let getUserMediaSuccess = (stream) => {
    try {
      if (window.localStream) {
        window.localStream.getTracks().forEach((track) => track.stop());
      }
    } catch (error) {
      console.log(error);
    }

    window.localStream = stream;
    localVideoRef.current.srcObject = stream;

    for (let id in connections) {
      if (id === socketIdRef.current) continue;

      connections[id].addStream(window.localStream);

      connections[id]
        .createOffer()
        .then((description) => {
          connections[id]
            .setLocalDescription(description)
            .then(() => {
              socketRef.current.emit(
                "signal",
                id,
                JSON.stringify({ sdp: connections[id].localDescription })
              );
            })
            .catch((error) => console.log(error));
        })
        .catch((error) => console.log(error));
    }

    stream.getTracks().forEach(
      (tracks) =>
        (tracks.onended = () => {
          setVideo(false);
          setAudio(false);

          try {
            let tracks = localVideoRef.current.srcObject.getTracks();
            tracks.forEach((track) => track.stop());
          } catch (error) {
            console.log(error);
          }

          let blackSilence = (...args) => new MediaStream([black(...args), silence()]);

          window.localStream = blackSilence();
          localVideoRef.current.srcObject = window.localStream;

          for (let id in connections) {
            connections[id].addStream(window.localStream);

            connections[id].createOffer().then((description) => {
              connections[id].setLocalDescription(description).then(() => {
                socketRef.current.emit(
                  "signal",
                  id,
                  JSON.stringify({ sdp: connections[id].localDescription })
                );
              });
            });
          }
        })
    );
  };

  //* Silence func Audio
  let silence = () => {
    let context = new AudioContext();
    let oscillator = context.createOscillator();
    let destination = oscillator.connect(context.createMediaStreamDestination());
    oscillator.start();
    context.resume();
    return Object.assign(destination.stream.getAudioTracks()[0], { enabled: false });
  };

  //* Black canvas
  let black = ({ width = 600, height = 480 } = {}) => {
    let canvas = Object.assign(document.createElement("canvas"), { width, height });
    canvas.getContext("2d").fillRect(0, 0, width, height);
    let stream = canvas.captureStream();
    return Object.assign(stream.getVideoTracks()[0], { enabled: false });
  };

  const getUserMedia = () => {
    if ((video && videoAvailable) || (audio && audioAvailable)) {
      navigator.mediaDevices
        .getUserMedia({ video: video, audio: audio })
        .then(getUserMediaSuccess)
        .then((stream) => {})
        .catch((error) => console.log(error));
    } else {
      try {
        let tracks = localVideoRef.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
      } catch (error) {
        console.log(error);
      }
    }
  };

  useEffect(() => {
    if (video !== undefined || audio !== undefined) {
      getUserMedia();
    }
  }, [audio, video]); // eslint-disable-line

  //* Accepting and sending offer for connection
  let gotMessageFromServer = (fromId, message) => {
    const signal = JSON.parse(message);
    const peer = connections[fromId];

    if (fromId === socketIdRef.current || !peer) return;

    if (signal.sdp) {
      const desc = new RTCSessionDescription(signal.sdp);

      if (desc.type === "offer") {
        if (peer.signalingState !== "stable") {
          console.warn("Skipping offer because signaling is not stable.");
          return;
        }

        peer
          .setRemoteDescription(desc)
          .then(() => peer.createAnswer())
          .then((answer) => peer.setLocalDescription(answer))
          .then(() => {
            socketRef.current.emit(
              "signal",
              fromId,
              JSON.stringify({ sdp: peer.localDescription })
            );
          })
          .catch((err) => console.error("Error handling offer & answer:", err));
      } else if (desc.type === "answer") {
        peer
          .setRemoteDescription(desc)
          .catch((err) => console.error("Error setting remote answer:", err));
      }
    }

    if (signal.ice) {
      if (peer.remoteDescription && peer.remoteDescription.type) {
        peer
          .addIceCandidate(new RTCIceCandidate(signal.ice))
          .catch((err) => console.error("Error adding ICE candidate:", err));
      } else {
        console.warn("ICE received before remote description was set.");
      }
    }
  };

  let addMessage = (data, sender, socketIdSender) => {
    setMessages((prevMessages) => [...prevMessages, { sender: sender, data: data }]);

    if (socketIdSender !== socketIdRef.current) {
      setNewMessages((prev) => prev + 1);
    }
  };

  let connectToSocketServer = () => {
    socketRef.current = io.connect(server_url, { secure: false });

    socketRef.current.on("signal", gotMessageFromServer);

    socketRef.current.on("connect", () => {
      socketRef.current.emit("join-call", window.location.href);

      socketIdRef.current = socketRef.current.id;

      socketRef.current.on("chat-message", addMessage);

      socketRef.current.on("user-left", (id) => {
        setVideos((videos) => videos.filter((video) => video.socketId !== id));
      });

      socketRef.current.on("user-joined", (id, clients) => {
        clients.forEach((socketListId) => {
          connections[socketListId] = new RTCPeerConnection(peerConfigConnections);

          connections[socketListId].onicecandidate = (event) => {
            if (event.candidate != null) {
              socketRef.current.emit(
                "signal",
                socketListId,
                JSON.stringify({ ice: event.candidate })
              );
            }
          };

          connections[socketListId].onaddstream = (event) => {
            let videoExists = videoRef.current.find(
              (video) => video.socketId === socketListId
            );

            if (videoExists) {
              setVideos((videos) => {
                const updatedVideos = videos.map((video) =>
                  video.socketId === socketListId ? { ...video, stream: event.stream } : video
                );
                videoRef.current = updatedVideos;
                return updatedVideos;
              });
            } else {
              let newVideo = {
                socketId: socketListId,
                stream: event.stream,
                autoPlay: true,
                playsinline: true,
              };

              setVideos((videos) => {
                const updatedVideos = [...videos, newVideo];
                videoRef.current = updatedVideos;
                return updatedVideos;
              });
            }
          };

          if (window.localStream !== undefined && window.localStream !== null) {
            connections[socketListId].addStream(window.localStream);
          } else {
            let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            connections[socketListId].addStream(window.localStream);
          }
        });

        if (id === socketIdRef.current) {
          for (let id2 in connections) {
            if (id2 === socketIdRef.current) continue;

            try {
              connections[id2].addStream(window.localStream);
            } catch (error) {
              console.log("Error : ", error);
            }

            connections[id2].createOffer().then((description) => {
              connections[id2]
                .setLocalDescription(description)
                .then(() => {
                  socketRef.current.emit(
                    "signal",
                    id2,
                    JSON.stringify({ sdp: connections[id2].localDescription })
                  );
                })
                .catch((error) => console.log(error));
            });
          }
        }
      });
    });
  };

  let getMedia = () => {
    setVideo(videoAvailable);
    setAudio(videoAvailable);
    connectToSocketServer();
  };

  let connect = () => {
    setAskForUsername(false);
    getMedia();
  };

  let handleVideo = () => setVideo(!video);
  let handleAudio = () => setAudio(!audio);

  let getDisplayMediaSuccess = (stream) => {
    try {
      if (window.localStream) {
        window.localStream.getTracks().forEach((track) => track.stop());
      }
    } catch (err) {
      console.log(err);
    }

    window.localStream = stream;
    localVideoRef.current.srcObject = stream;

    for (let id in connections) {
      if (id === socketIdRef.current) continue;

      connections[id].addStream(window.localStream);
      connections[id]
        .createOffer()
        .then((description) => {
          connections[id]
            .setLocalDescription(description)
            .then(() => {
              socketRef.current.emit(
                "signal",
                id,
                JSON.stringify({ sdp: connections[id].localDescription })
              );
            })
            .catch((err) => console.log(err));
        })
        .catch((err) => console.log(err));
    }

    stream.getTracks().forEach(
      (track) =>
        (track.onended = () => {
          stopScreenShare();
        })
    );
  };

  const stopScreenShare = () => {
    setScreen(false);
    try {
      if (window.localStream) {
        window.localStream.getTracks().forEach((track) => track.stop());
      }
    } catch (err) {
      console.log(err);
    }
    getUserMedia();
  };

  let getDisplayMedia = async () => {
    setVideo(false);
    if (screen) {
      try {
        if (navigator.mediaDevices.getDisplayMedia) {
          const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true,
          });
          getDisplayMediaSuccess(stream);
        }
      } catch (err) {
        console.log(err);
        setScreen(false);
      }
    } else {
      stopScreenShare();
    }
  };

  useEffect(() => {
    if (screen === true) {
      getDisplayMedia();
    } else if (screen === false) {
      setVideo(true);
      getUserMedia();
    }
  }, [screen]); // eslint-disable-line

  let handleScreenShare = () => setScreen(!screen);

  let sendMessage = (e) => {
    e.preventDefault();
    if (message.trim() !== "") {
      socketRef.current.emit("chat-message", message, username);
      setMessage("");
    }
  };

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleEndCall = () => {
    try {
      let tracks = localVideoRef.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
    } catch (error) {
      console.log(error);
    }
    routeTo("/");
  };

  return (
    <div className="w-full min-h-[100dvh] h-[100dvh] bg-[#FF3EA5] text-[#111] overflow-hidden" style={BG_STYLE}>
      {askForUsername === true ? (
        /* ── Lobby ── */
        <div className="w-full h-full flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-[460px] relative animate-[lm-pop_0.5s_ease-out]">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 -rotate-3 bg-[#FFE600] border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] px-3 py-0.5 text-[10px] font-black uppercase whitespace-nowrap z-10">
              Almost there!
            </div>

            <div className="bg-[#FFF7EC] border-4 border-[#111] shadow-[8px_8px_0_0_#111] mt-3">
              <div
                className="bg-[#FF2D55] text-white border-b-4 border-[#111] px-5 py-3 text-2xl uppercase"
                style={ANTON}
              >
                Enter the lobby
              </div>

              <div className="p-5 space-y-4">
                <div className="relative w-full aspect-video bg-[#111] border-[3px] border-[#111] shadow-[4px_4px_0_0_#111] overflow-hidden">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    className="w-full h-full object-cover -scale-x-100"
                  />
                </div>

                <div>
                  <label htmlFor="username" className="block text-[11px] font-bold uppercase tracking-wider mb-1.5">
                    Your name
                  </label>
                  <input
                    type="text"
                    id="username"
                    autoFocus
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Stranger"
                    className="w-full bg-white border-[3px] border-[#111] px-3 py-2.5 text-sm font-bold text-[#111] outline-none shadow-[3px_3px_0_0_#111] focus:bg-[#FFE600] transition-colors"
                  />
                </div>

                <button
                  onClick={connect}
                  className="w-full bg-[#3FE0B5] hover:bg-[#33cfa4] text-[#111] border-[3px] border-[#111] shadow-[4px_4px_0_0_#111] hover:shadow-[2px_2px_0_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none transition-all py-2.5 uppercase text-lg cursor-pointer"
                  style={{ ...ANTON, letterSpacing: 1 }}
                >
                  Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ── Meeting room ── */
        <div className="relative w-full h-full">
          {/* Remote videos grid */}
          <div className="absolute inset-0 top-0 w-full h-full overflow-y-auto p-3 md:p-6 pb-32 flex flex-wrap gap-4 md:gap-6 content-start">
            {videos.length > 0 ? (
              videos.map((video) => {
                const isFull = fullScreenId === video.socketId;
                return (
                  <div
                    key={video.socketId}
                    className="border-4 border-[#111] shadow-[6px_6px_0_0_#111] bg-[#111] overflow-hidden"
                  >
                    <RemoteVideo
                      stream={video.stream}
                      socketId={video.socketId}
                      isFullScreen={isFull}
                      onClick={() => setFullScreenId(isFull ? null : video.socketId)}
                    />
                  </div>
                );
              })
            ) : (
              <div className="w-full flex items-center justify-center">
                <div
                  className="bg-[#FFE600] border-4 border-[#111] shadow-[6px_6px_0_0_#111] px-6 py-4 text-2xl md:text-3xl uppercase animate-[lm-pop_0.5s_ease-out]"
                  style={ANTON}
                >
                  Nobody in the room yet
                </div>
              </div>
            )}
          </div>

          {/* Your video (floating) */}
          <div className="absolute z-[1000] bottom-28 md:bottom-28 left-3 md:left-6 w-[130px] md:w-[220px] aspect-video border-4 border-[#111] bg-[#111] shadow-[4px_4px_0_0_#111] -rotate-1 hover:rotate-0 transition-transform duration-300 overflow-hidden">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              className="w-full h-full object-cover -scale-x-100"
            />
          </div>

          {/* Controls bar */}
          <div className="absolute bottom-4 left-0 w-full flex justify-center z-[1000] px-3">
            <div className="flex items-center gap-3 md:gap-4 bg-[#FFE600] border-4 border-[#111] shadow-[6px_6px_0_0_#111] px-4 md:px-6 py-2.5">
              <button onClick={handleVideo} className={controlClass} aria-label="Toggle camera">
                {video === true ? <FaVideo size={20} /> : <FaVideoSlash size={20} />}
              </button>

              <button
                onClick={handleEndCall}
                className="w-12 h-12 md:w-14 md:h-14 flex items-center justify-center bg-[#FF2D55] text-white border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#111] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                aria-label="End call"
              >
                <MdCallEnd size={26} />
              </button>

              <button onClick={handleAudio} className={controlClass} aria-label="Toggle microphone">
                {audio === true ? <IoMdMic size={20} /> : <IoMdMicOff size={20} />}
              </button>

              {screenAvailable === true && (
                <button onClick={handleScreenShare} className={controlClass} aria-label="Share screen">
                  {screen === true ? <MdScreenShare size={20} /> : <MdStopScreenShare size={20} />}
                </button>
              )}

              <button
                onClick={() => {
                  setShowModel((prev) => !prev);
                  if (!showModel) setNewMessages(0);
                }}
                className={`${controlClass} relative`}
                aria-label="Toggle chat"
              >
                <IoChatboxEllipsesSharp size={20} />
                {newMessages > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#FF3EA5] text-white border-2 border-[#111] text-xs font-black min-w-[22px] h-[22px] px-1 rounded-full flex items-center justify-center animate-[lm-pop_0.3s_ease-out]">
                    {newMessages}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Chat panel */}
          <div
            className={`absolute right-3 md:right-6 top-3 md:top-6 bottom-28 w-[calc(100%-1.5rem)] md:w-[360px] max-w-[400px] bg-[#FFF7EC] border-4 border-[#111] shadow-[8px_8px_0_0_#111] flex flex-col z-[1000000000] origin-top-right transition-all duration-300 ${
              showModel ? "scale-100 opacity-100" : "scale-0 opacity-0 pointer-events-none"
            }`}
          >
            <div
              className="bg-[#111] text-white border-b-4 border-[#111] px-4 py-2.5 text-xl uppercase"
              style={ANTON}
            >
              Chat
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length > 0 ? (
                messages.map((msg, index) => (
                  <div key={index} className="flex flex-col gap-1">
                    <span className="text-[11px] font-black uppercase text-[#111]">
                      {msg.sender}
                    </span>
                    <p className="bg-white text-[#111] border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] px-3 py-2 text-sm font-semibold break-words">
                      {msg.data}
                    </p>
                  </div>
                ))
              ) : (
                <div className="h-full flex items-center justify-center text-center text-sm font-bold uppercase text-[#6b6b6b] p-4">
                  Say hi to start the chat
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={sendMessage}
              className="flex border-t-4 border-[#111] bg-white"
            >
              <input
                type="text"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 min-w-0 px-3 py-3 text-sm font-semibold outline-none focus:bg-[#FFE600]/30"
              />
              <button
                type="submit"
                className="bg-[#3FE0B5] hover:bg-[#33cfa4] text-[#111] border-l-4 border-[#111] px-5 uppercase font-black text-sm cursor-pointer transition-colors"
                style={ANTON}
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes lm-pop {
          0% { opacity: 0; transform: scale(0.92) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default VideoMeet;