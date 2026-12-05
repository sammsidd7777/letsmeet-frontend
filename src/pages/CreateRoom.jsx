import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext";
import { RiLogoutCircleRLine } from "react-icons/ri";
import { MdHistory } from "react-icons/md";

const ANTON = { fontFamily: "Anton, Impact, sans-serif" };

const API_BASE = "https://letsmeet-t85e.onrender.com/api/v1/users";

// Created once, outside the component, so it isn't rebuilt on every render
const axiosInstance = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const CreateRoom = () => {
  const [roomCode, setRoomCode] = useState("");
  const [timeString, setTimeString] = useState("");
  const [loading, setLoading] = useState(true);
  const { userData, setUserData, getUserHistory, addUserHistory } = useContext(AuthContext);
  const navigate = useNavigate();

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axiosInstance.get("/auth-check");
        if (res.data.authenticated) {
          setUserData(res.data.user);
          setLoading(false);
        } else {
          navigate("/auth");
          toast.error("Not authenticated");
        }
      } catch (error) {
        console.log(error);
        navigate("/auth");
      }
    };

    checkAuth();
  }, []); // eslint-disable-line

  // Clock in the navbar, updated every minute
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const day = now.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
      });
      setTimeString(`${time} • ${day}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleJoinVideoCall = async () => {
    if (!roomCode.trim()) return;

    try {
      const response = await addUserHistory(userData._id, roomCode);
      console.log("Adding History: ", response);
      toast.success(response.message);
      const code = roomCode.trim();
      setRoomCode("");
      navigate(`/${code}`);
    } catch (error) {
      toast.error("Could not join the room. Please try again.");
      console.log("Join room failed: ", error);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await axiosInstance.get("/logout");
      setUserData(null);
      toast.success(res.data.message);
      if (res.data.success) navigate("/");
    } catch (error) {
      console.log("Logout failed: ", error);
    }
  };

  const handleGetAllHistory = async () => {
    try {
      const history = await getUserHistory(userData?._id);
      navigate("/user-meetings-history", {
        state: { meetingHistory: history.data },
      });
    } catch (error) {
      toast.error("Failed to fetch meeting history");
      console.log("Error fetching history: ", error);
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-[100dvh] w-full flex items-center justify-center bg-[#FF3EA5]"
        style={{
          backgroundImage: "radial-gradient(rgba(17,17,17,0.12) 1.5px, transparent 1.5px)",
          backgroundSize: "18px 18px",
        }}
      >
        <div className="bg-[#FFE600] border-4 border-[#111] shadow-[6px_6px_0_0_#111] px-6 py-4 text-3xl uppercase animate-[lm-pop_0.5s_ease-out]" style={ANTON}>
          Checking authentication...
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col bg-[#FF3EA5] text-[#111] selection:bg-[#FFE600] overflow-x-clip"
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        backgroundImage: "radial-gradient(rgba(17,17,17,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "18px 18px",
      }}
    >
      {/* Navbar */}
      <nav className="w-full bg-[#111] border-b-4 border-[#111] px-4 md:px-8 py-3 flex flex-wrap justify-between items-center gap-3">
        <Link
          to="/"
          className="bg-[#FFE600] text-[#111] border-[3px] border-[#111] shadow-[3px_3px_0_0_#FF3EA5] px-3 pt-1 pb-0.5 text-2xl leading-none uppercase -rotate-2 hover:rotate-0 transition-transform duration-300"
          style={ANTON}
        >
          Let'sMeet!
        </Link>

        <ul className="flex items-center gap-4 md:gap-8 text-sm font-bold uppercase">
          <li className="hidden md:block text-[#FFE600]">{timeString}</li>

          <li>
            <button
              type="button"
              onClick={handleGetAllHistory}
              className="flex items-center gap-1.5 bg-white text-[#111] border-[3px] border-[#111] shadow-[3px_3px_0_0_#FFE600] px-3 py-1.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#FFE600] transition-all cursor-pointer"
            >
              <MdHistory size={18} />
              History
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-[#FF2D55] text-white border-[3px] border-[#111] shadow-[3px_3px_0_0_#FFE600] px-3 py-1.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#FFE600] transition-all cursor-pointer"
            >
              <RiLogoutCircleRLine size={18} />
              Logout
            </button>
          </li>
        </ul>
      </nav>

      {/* Main */}
      <main className="flex-1 w-full flex items-center justify-center px-4 md:px-10 py-10">
        <div className="w-full max-w-[900px] grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 items-center">
          {/* Left: form */}
          <section className="flex flex-col gap-5 animate-[lm-pop_0.5s_ease-out]">
            <div className="inline-block self-start bg-[#2F6BFF] text-white border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] px-3 py-1 text-xs font-black uppercase -rotate-2">
              Private room
            </div>

            <div>
              <h2 className="text-lg font-bold uppercase tracking-wide">
                Welcome 👋{" "}
                <span className="bg-[#111] text-white px-2 py-0.5 inline-block -rotate-1">
                  {userData?.name || "User"}
                </span>
              </h2>
              <h1
                className="mt-3 text-5xl md:text-6xl uppercase leading-[0.9] tracking-tight"
                style={ANTON}
              >
                Create or <span className="text-[#FFE600]" style={{ WebkitTextStroke: "2px #111", textShadow: "3px 3px 0 #111" }}>join</span> a meeting
              </h1>
            </div>

            <input
              type="text"
              placeholder="Enter room code"
              value={roomCode}
              autoFocus
              onChange={(e) => setRoomCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleJoinVideoCall()}
              className="w-full md:w-[85%] bg-white border-[3px] border-[#111] px-4 py-3 text-base font-bold text-[#111] placeholder:text-[#6b6b6b] placeholder:font-semibold outline-none shadow-[4px_4px_0_0_#111] focus:bg-[#FFE600] transition-colors"
            />

            <button
              type="button"
              onClick={handleJoinVideoCall}
              className="w-full md:w-[85%] bg-[#3FE0B5] hover:bg-[#33cfa4] text-[#111] border-[3px] border-[#111] shadow-[4px_4px_0_0_#111] hover:shadow-[2px_2px_0_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all py-3 uppercase text-xl cursor-pointer"
              style={{ ...ANTON, letterSpacing: 1 }}
            >
              Create / Join Room
            </button>
          </section>

          {/* Right: image card */}
          <section className="flex justify-center md:justify-end animate-[lm-pop_0.6s_ease-out]">
            <div className="relative bg-[#FFF7EC] border-4 border-[#111] shadow-[8px_8px_0_0_#111] p-3 rotate-2 hover:rotate-0 transition-transform duration-500 w-[90%] max-w-sm">
              <div className="absolute -top-3 -right-3 bg-[#FFE600] border-[3px] border-[#111] px-2 py-0.5 text-[10px] font-black uppercase -rotate-6">
                Free!
              </div>
              <img
                src="https://images.unsplash.com/photo-1637592156141-d41fb6234e71?q=80&w=2753&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                alt="People in a video meeting"
                className="w-full aspect-square object-cover border-[3px] border-[#111]"
              />
            </div>
          </section>
        </div>
      </main>

      <style>{`
        @keyframes lm-pop {
          0% { opacity: 0; transform: scale(0.92) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default CreateRoom;