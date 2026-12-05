import { Link } from "react-router-dom";

const ANTON = { fontFamily: "Anton, Impact, sans-serif" };

const ErrorPage = () => {
  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col items-center justify-center text-center px-4 py-10 bg-[#FF3EA5] text-[#111] overflow-hidden"
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        backgroundImage: "radial-gradient(rgba(17,17,17,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "18px 18px",
      }}
    >
      {/* Big 404 sticker */}
      <div className="relative animate-[lm-bob_3s_ease-in-out_infinite]">
        <h1
          className="text-[clamp(96px,22vw,200px)] leading-none uppercase text-[#FFE600]"
          style={{
            ...ANTON,
            WebkitTextStroke: "3px #111",
            textShadow: "8px 8px 0 #111",
          }}
        >
          404
        </h1>
        <span className="absolute -top-3 -right-4 md:-right-8 bg-[#2F6BFF] text-white border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] px-3 py-1 text-xs font-black uppercase rotate-12">
          Oops!
        </span>
      </div>

      {/* Message card */}
      <div className="mt-6 max-w-md w-full bg-[#FFF7EC] border-4 border-[#111] shadow-[8px_8px_0_0_#111] p-6 -rotate-1 animate-[lm-pop_0.5s_ease-out]">
        <p className="text-2xl md:text-3xl uppercase leading-tight" style={ANTON}>
          Page not found 🚧
        </p>
        <p className="mt-3 text-sm md:text-base font-semibold leading-relaxed">
          The page you're looking for doesn't exist. Pehli fursat mein nikal.
        </p>
      </div>

      <Link
        to="/"
        className="mt-8 inline-block bg-[#3FE0B5] hover:bg-[#33cfa4] text-[#111] border-[3px] border-[#111] shadow-[4px_4px_0_0_#111] hover:shadow-[2px_2px_0_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all px-8 py-3 uppercase text-xl"
        style={{ ...ANTON, letterSpacing: 1 }}
      >
        Go to homepage
      </Link>

      <style>{`
        @keyframes lm-pop {
          0% { opacity: 0; transform: scale(0.92) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes lm-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
};

export default ErrorPage;