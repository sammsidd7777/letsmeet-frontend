
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import InterestTags from "../components/matching/InterestTags.jsx";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:8000";

const COUNTRIES = [
  "Any Country", "United States", "India", "United Kingdom", "Canada",
  "Australia", "Germany", "France", "Japan", "Brazil", "Mexico",
  "South Korea", "Indonesia", "Philippines", "Turkey", "Italy",
  "Spain", "Netherlands", "Sweden", "Norway", "Denmark",
];

const BURST_CLIP =
  "polygon(50% 0%,61% 12%,76% 6%,79% 22%,95% 22%,89% 37%,100% 50%,89% 63%,95% 78%,79% 78%,76% 94%,61% 88%,50% 100%,39% 88%,24% 94%,21% 78%,5% 78%,11% 63%,0% 50%,11% 37%,5% 22%,21% 22%,24% 6%,39% 12%)";

const ANTON = { fontFamily: "Anton, Impact, sans-serif" };

const LandingPage = () => {
  const [interests, setInterests] = useState([]);
  const [name, setName] = useState("");
  const [gender, setGender] = useState("Any");
  const [country, setCountry] = useState("Any Country");
  const [onlineCount, setOnlineCount] = useState(null);
  const [chatting, setChatting] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    let sessionId = sessionStorage.getItem("letsmeet_session");

    if (!sessionId) {
      sessionId =
        Math.random().toString(36).substring(2, 15) +
        "-" +
        Date.now();

      sessionStorage.setItem("letsmeet_session", sessionId);
    }

    const s = io(SERVER_URL, {
      query: { sessionId },
      reconnection: true,
      reconnectionAttempts: 3,
    });

    const onCount = ({ count, chatting: chattingCount }) => {
      setOnlineCount(count || 0);
      setChatting(chattingCount || 0);
    };

    s.on("online-count", onCount);

    const handleUnload = () => s.disconnect();
    window.addEventListener("beforeunload", handleUnload);

    return () => {
      s.off("online-count", onCount);
      s.disconnect();
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, []);

  const handleStart = (selectedMode) => {
    navigate("/chat", {
      state: {
        mode: selectedMode,
        interests,
        name: name || "Stranger",
        gender,
        country,
      },
    });
  };

  const fieldClass =
    "w-full min-w-0 bg-white border-4 border-[#111] px-3 sm:px-4 py-3 text-base font-bold text-[#111] outline-none rounded-none appearance-none shadow-[4px_4px_0_0_#111] sm:shadow-[6px_6px_0_0_#111] focus:bg-[#FFE600] transition-all duration-300 focus:-translate-y-1 focus:shadow-[6px_6px_0_0_#111]";

  const labelClass =
    "block text-xs font-bold uppercase tracking-wider mb-2";

  return (
    <div
      className="min-h-screen w-full bg-[#FF3EA5] text-[#111] selection:bg-[#FFE600] selection:text-[#111] overflow-x-clip relative"
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        backgroundImage:
          "radial-gradient(rgba(17,17,17,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "18px 18px",
      }}
    >
      {/* Animated Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="floating-shape absolute top-[15%] left-[4%] w-12 h-12 bg-[#FFE600] border-4 border-black rotate-12" />

        <div className="floating-shape-delay absolute top-[48%] left-[45%] w-8 h-8 rounded-full bg-[#3FE0B5] border-[3px] border-black" />

        <div className="floating-shape absolute bottom-[12%] right-[5%] w-16 h-16 bg-[#2F6BFF] border-4 border-black rotate-45" />

        <div className="floating-shape-delay absolute top-[70%] left-[8%] text-5xl font-black text-[#FFE600]">
          ✳
        </div>

        <div className="floating-shape absolute top-[25%] right-[8%] text-5xl font-black">
          ✦
        </div>
      </div>

      {/* Ticker */}
      <div className="relative z-10 bg-[#111] text-[#FFE600] overflow-hidden whitespace-nowrap py-2 sm:py-2.5 border-b-4 border-[#111]">
        <div
          className="inline-block"
          style={{
            ...ANTON,
            fontSize: "clamp(13px, 2.5vw, 18px)",
            letterSpacing: 2,
            animation: "lm-ticker 22s linear infinite",
          }}
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i}>
              NEW PEOPLE EVERY SECOND ✶ NO SIGN UP ✶ JUST TALK ✶
            </span>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="relative z-10 w-full px-4 sm:px-6 pt-5 sm:pt-6 pb-2">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-3">
          <div
            className="logo-entrance bg-[#FFE600] border-4 border-[#111] shadow-[4px_4px_0_0_#111] sm:shadow-[6px_6px_0_0_#111] px-3 sm:px-4 pt-1.5 pb-1 text-2xl sm:text-4xl leading-none -rotate-3 uppercase"
            style={ANTON}
          >
            Let'sMeet!
          </div>

          <div className="online-entrance bg-white border-4 border-[#111] shadow-[4px_4px_0_0_#111] sm:shadow-[6px_6px_0_0_#111] px-3 sm:px-4 py-2 font-bold text-xs sm:text-sm uppercase flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#3FE0B5] opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#16C784] border border-black" />
            </span>

            {onlineCount !== null ? (
              <>
                <span className="text-[#FF2D55]">
                  {onlineCount.toLocaleString()}
                </span>
                <span>people online</span>
              </>
            ) : (
              <span>Connecting...</span>
            )}

            {chatting > 0 && (
              <span className="hidden sm:inline ml-1 bg-[#2F6BFF] text-white px-2 py-0.5 border-2 border-[#111]">
                {chatting} chatting
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 w-full px-4 sm:px-6 pt-6 pb-16 lg:pt-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-14 items-start">

          {/* Hero */}
          <section className="relative pt-8 sm:pt-6 pr-2">
            <div
              className="free-sticker absolute top-0 right-2 sm:right-0 lg:right-4 w-24 h-24 sm:w-32 sm:h-32 bg-[#2F6BFF] text-white flex items-center justify-center text-center uppercase leading-none text-base sm:text-[22px] z-10"
              style={{ clipPath: BURST_CLIP, ...ANTON }}
            >
              Free<br />forever
            </div>

            <h1
              className="uppercase leading-[0.9] tracking-tight text-[clamp(52px,12vw,140px)] mb-8 break-words"
              style={ANTON}
            >
              <span className="block hero-line hero-delay-1">
                Talk to
              </span>

              <span className="inline-block bg-[#111] text-white px-3 -rotate-2 my-1.5 hero-line hero-delay-2">
                strangers
              </span>

              <span
                className="block text-[#FFE600] hero-line hero-delay-3"
                style={{
                  WebkitTextStroke: "2px #111",
                  textShadow: "4px 4px 0 #111",
                }}
              >
                right now.
              </span>
            </h1>

            <p
              className="hero-description bg-white border-4 border-[#111] shadow-[6px_6px_0_0_#111] sm:shadow-[8px_8px_0_0_#111] p-4 sm:p-5 max-w-lg text-base sm:text-xl leading-snug mb-6 font-black"
              style={{ fontFamily: "'Archivo Black', sans-serif" }}
            >
              We pick one random person and drop you into a one-on-one chat.
              Zero profile. Zero fuss.
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              <span className="feature-tag tag-one bg-[#3FE0B5] border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] sm:shadow-[4px_4px_0_0_#111] px-3 py-1.5 sm:px-3.5 sm:py-2 font-bold uppercase text-xs sm:text-sm">
                Anonymous
              </span>

              <span className="feature-tag tag-two bg-[#FFE600] border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] sm:shadow-[4px_4px_0_0_#111] px-3 py-1.5 sm:px-3.5 sm:py-2 font-bold uppercase text-xs sm:text-sm rotate-2">
                Text or video
              </span>

              <span className="feature-tag tag-three bg-white border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] sm:shadow-[4px_4px_0_0_#111] px-3 py-1.5 sm:px-3.5 sm:py-2 font-bold uppercase text-xs sm:text-sm -rotate-1">
                Next in 1 tap
              </span>
            </div>

            <div className="warning-box bg-[#FFE600] border-4 border-[#111] shadow-[5px_5px_0_0_#111] p-4 max-w-lg text-sm font-bold leading-relaxed">
              <span className="font-black uppercase">⚠ Heads up:</span>{" "}
              Predators have been known to use random chat sites. Never share
              personal information.
            </div>
          </section>

          {/* Form Card */}
          <section className="form-entrance relative w-full max-w-lg mx-auto lg:mx-0 lg:ml-auto pt-8 sm:pt-6 pr-2 pb-4 rotate-0 sm:rotate-[1.2deg]">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 -rotate-3 bg-[#FFE600] border-[3px] border-[#111] px-3 sm:px-4 py-1 font-black text-[11px] sm:text-xs uppercase whitespace-nowrap z-10">
              Pick your vibe!
            </div>

            <div className="form-card bg-[#FFF7EC] border-4 sm:border-[5px] border-[#111] shadow-[8px_8px_0_0_#111] sm:shadow-[14px_14px_0_0_#111] mt-4">
              <div
                className="bg-[#FF2D55] text-white border-b-4 sm:border-b-[5px] border-[#111] px-5 sm:px-6 py-3 sm:py-4 text-2xl sm:text-3xl uppercase tracking-wide"
                style={ANTON}
              >
                Start here
              </div>

              <div className="p-5 sm:p-7 space-y-4 sm:space-y-5">

                <div className="form-field field-delay-1">
                  <label className={labelClass}>
                    Your alias (optional)
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Stranger"
                    maxLength={24}
                    className={fieldClass}
                  />
                </div>

                <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 form-field field-delay-2">
                  <div className="min-w-0">
                    <label className={labelClass}>Gender</label>

                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className={fieldClass}
                    >
                      <option value="Any">Any</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label className={labelClass}>Country</label>

                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className={fieldClass}
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-field field-delay-3">
                  <label className={labelClass}>
                    Interests (press Enter)
                  </label>

                  <div className="border-4 border-[#111] bg-white shadow-[4px_4px_0_0_#111] sm:shadow-[6px_6px_0_0_#111] focus-within:bg-[#FFE600]/30 transition-all duration-300">
                    <InterestTags
                      interests={interests}
                      setInterests={setInterests}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 pt-2 form-field field-delay-4">
                  <button
                    onClick={() => handleStart("text")}
                    className="action-button bg-[#FFE600] hover:bg-[#ffd900] text-[#111] border-4 border-[#111] shadow-[5px_5px_0_0_#111] sm:shadow-[6px_6px_0_0_#111] uppercase text-xl sm:text-2xl cursor-pointer py-3.5 sm:py-4"
                    style={{ ...ANTON, letterSpacing: 1 }}
                  >
                    Text <span className="inline-block">→</span>
                  </button>

                  <button
                    onClick={() => handleStart("video")}
                    className="action-button bg-[#3FE0B5] hover:bg-[#33cfa4] text-[#111] border-4 border-[#111] shadow-[5px_5px_0_0_#111] sm:shadow-[6px_6px_0_0_#111] uppercase text-xl sm:text-2xl cursor-pointer py-3.5 sm:py-4"
                    style={{ ...ANTON, letterSpacing: 1 }}
                  >
                    Video <span className="inline-block">↗</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Animation Styles */}
      <style>{`
        @keyframes lm-ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @keyframes heroReveal {
          0% {
            opacity: 0;
            transform: translateY(55px) skewY(5deg);
            filter: blur(8px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) skewY(0);
            filter: blur(0);
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(65px) rotate(2deg);
          }
          to {
            opacity: 1;
            transform: translateX(0) rotate(0);
          }
        }

        @keyframes floatSticker {
          0%, 100% {
            transform: translateY(0) rotate(10deg);
          }
          50% {
            transform: translateY(-13px) rotate(16deg);
          }
        }

        @keyframes floatShape {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-25px) rotate(18deg);
          }
        }

        @keyframes tagPop {
          from {
            opacity: 0;
            transform: scale(0.5) rotate(-10deg);
          }
          to {
            opacity: 1;
            transform: scale(1) rotate(0);
          }
        }

        @keyframes softPulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.025);
          }
        }

        .logo-entrance {
          animation: slideInLeft 0.7s cubic-bezier(.2,.8,.2,1) both;
        }

        .online-entrance {
          animation: slideInRight 0.7s ease-out both;
          animation-delay: 0.2s;
        }

        .hero-line {
          opacity: 0;
          animation: heroReveal 0.8s cubic-bezier(.16,1,.3,1) forwards;
        }

        .hero-delay-1 { animation-delay: 0.15s; }
        .hero-delay-2 { animation-delay: 0.35s; }
        .hero-delay-3 { animation-delay: 0.55s; }

        .free-sticker {
          animation: floatSticker 3.5s ease-in-out infinite;
          animation-delay: 1s;
        }

        .hero-description {
          opacity: 0;
          animation: slideInLeft 0.8s ease-out 0.8s forwards;
        }

        .feature-tag {
          opacity: 0;
          animation: tagPop 0.5s cubic-bezier(.2,.8,.2,1) forwards;
        }

        .tag-one { animation-delay: 0.9s; }
        .tag-two { animation-delay: 1.05s; }
        .tag-three { animation-delay: 1.2s; }

        .warning-box {
          opacity: 0;
          animation: slideInLeft 0.7s ease-out 1.3s forwards;
          transition: transform 0.3s ease;
        }

        .warning-box:hover {
          transform: translateY(-4px);
        }

        .form-entrance {
          opacity: 0;
          animation: slideInRight 0.9s cubic-bezier(.16,1,.3,1) 0.3s forwards;
        }

        .form-card {
          transition: box-shadow 0.3s ease, transform 0.3s ease;
        }

        .form-card:hover {
          transform: translateY(-5px);
          box-shadow: 14px 14px 0 0 #111;
        }

        .form-field {
          opacity: 0;
          animation: slideInLeft 0.6s ease-out forwards;
        }

        .field-delay-1 { animation-delay: 0.7s; }
        .field-delay-2 { animation-delay: 0.85s; }
        .field-delay-3 { animation-delay: 1s; }
        .field-delay-4 { animation-delay: 1.15s; }

        .action-button {
          transition: all 0.25s cubic-bezier(.2,.8,.2,1);
        }

        .action-button:hover {
          transform: translate(-3px, -3px);
          box-shadow: 9px 9px 0 0 #111;
        }

        .action-button:hover span {
          transform: translateX(5px);
        }

        .action-button span {
          transition: transform 0.25s ease;
        }

        .action-button:active {
          transform: translate(5px, 5px);
          box-shadow: none;
        }

        .floating-shape {
          animation: floatShape 6s ease-in-out infinite;
        }

        .floating-shape-delay {
          animation: floatShape 7s ease-in-out infinite;
          animation-delay: 1.5s;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }

          .hero-line,
          .hero-description,
          .feature-tag,
          .warning-box,
          .form-entrance,
          .form-field {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
