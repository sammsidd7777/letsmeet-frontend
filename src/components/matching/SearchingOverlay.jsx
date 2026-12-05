const ANTON = { fontFamily: "Anton, Impact, sans-serif" };

const SearchingOverlay = () => {
  return (
    <div
      className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[#FF3EA5]/90 backdrop-blur-sm px-4 overflow-hidden"
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        backgroundImage: "radial-gradient(rgba(17,17,17,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "18px 18px",
      }}
      role="status"
      aria-live="polite"
    >
      {/* Floating sticker */}
      <span className="absolute top-[18%] left-[12%] bg-[#FFE600] border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] px-2 py-0.5 text-xs font-black uppercase -rotate-12 animate-[lm-float_4s_ease-in-out_infinite]">
        Hang tight!
      </span>
      <span className="absolute bottom-[18%] right-[12%] bg-[#3FE0B5] border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] px-2 py-0.5 text-xs font-black uppercase rotate-12 animate-[lm-float_5s_ease-in-out_infinite_reverse]">
        Almost there
      </span>

      {/* Card */}
      <div className="relative w-full max-w-md bg-[#FFF7EC] border-4 border-[#111] shadow-[8px_8px_0_0_#111] animate-[lm-pop_0.4s_ease-out]">
        <div
          className="bg-[#FF2D55] text-white border-b-4 border-[#111] px-5 py-3 text-xl uppercase tracking-wide text-center"
          style={ANTON}
        >
          Finding a stranger
        </div>

        <div className="p-6 flex flex-col items-center text-center">
          {/* Spinner: a yellow ring with a black dot that orbits */}
          <div className="relative w-20 h-20 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-[#111] bg-white" />
            <div className="absolute inset-0 animate-spin">
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#FFE600] border-[3px] border-[#111]" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center text-2xl">
              💬
            </div>
          </div>

          <h2 className="text-2xl uppercase leading-tight mb-3" style={ANTON}>
            Connecting to server...
          </h2>

          <p className="w-full text-sm font-bold border-t-[3px] border-dashed border-[#111] pt-4 flex items-center justify-center gap-2">
            Looking for someone you can chat with
            <span className="inline-flex gap-1" aria-hidden="true">
              <span className="w-1.5 h-1.5 bg-[#111] rounded-full animate-[lm-blink_1.2s_infinite]" />
              <span className="w-1.5 h-1.5 bg-[#111] rounded-full animate-[lm-blink_1.2s_0.2s_infinite]" />
              <span className="w-1.5 h-1.5 bg-[#111] rounded-full animate-[lm-blink_1.2s_0.4s_infinite]" />
            </span>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes lm-pop {
          0% { opacity: 0; transform: scale(0.92) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes lm-float {
          0%, 100% { transform: translateY(0) rotate(-12deg); }
          50% { transform: translateY(-10px) rotate(-8deg); }
        }
        @keyframes lm-blink {
          0%, 80%, 100% { opacity: 0.2; }
          40% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default SearchingOverlay;