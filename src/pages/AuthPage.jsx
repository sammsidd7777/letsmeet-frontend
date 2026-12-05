import { useContext, useEffect, useRef, useState } from "react";
import { IoIosLock } from "react-icons/io";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext";

const ANTON = { fontFamily: "Anton, Impact, sans-serif" };

const AuthPage = () => {
  const [formState, setFormState] = useState(0); // 0 = login, 1 = register
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const fullNameRef = useRef(null);
  const usernameRef = useRef(null);

  const { handleRegister, handleLogin, setUserData } = useContext(AuthContext);

  // Focus the first field whenever the tab changes
  useEffect(() => {
    if (formState === 0) {
      usernameRef.current?.focus();
    } else {
      fullNameRef.current?.focus();
    }
    setError("");
  }, [formState]);

  const handleAuth = async () => {
    try {
      if (formState === 0) {
        const result = await handleLogin(username.trim(), password.trim());
        toast.success(result.data.message);
        setError("");
      }

      if (formState === 1) {
        const result = await handleRegister(
          fullName.trim(),
          username.trim(),
          password.trim()
        );
        toast.success(result.data.message);
        setUserData(result.data);
        setError("");
        setFormState(0);
      }
    } catch (err) {
      const message =
        err?.response?.data?.message || "Something went wrong. Please try again.";
      setError(message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim() || (formState === 1 && !fullName.trim())) {
      return toast.error("Please fill all fields.");
    }

    handleAuth();
    setFullName("");
    setUsername("");
    setPassword("");
  };

  const inputClass =
    "w-full bg-white border-[3px] border-[#111] px-4 py-3 text-base font-bold text-[#111] placeholder:text-[#6b6b6b] placeholder:font-semibold outline-none rounded-none shadow-[4px_4px_0_0_#111] focus:bg-[#FFE600] transition-colors";

  const labelClass = "block text-xs font-bold uppercase tracking-wider mb-1.5";

  const tabClass = (active) =>
    `flex-1 py-2.5 border-[3px] border-[#111] uppercase text-lg cursor-pointer transition-all ${
      active
        ? "bg-[#FFE600] shadow-[4px_4px_0_0_#111] translate-x-[-2px] translate-y-[-2px]"
        : "bg-white hover:bg-[#FFF7EC]"
    }`;

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center bg-[#FF3EA5] px-4 py-10 text-[#111]"
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        backgroundImage: "radial-gradient(rgba(17,17,17,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "18px 18px",
      }}
    >
      <div className="w-full max-w-[420px] relative">
        {/* Top tag */}
        <div
          className="absolute -top-4 left-1/2 -translate-x-1/2 -rotate-3 bg-[#2F6BFF] text-white border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] px-4 py-1 uppercase text-xs font-black whitespace-nowrap z-10"
        >
          Welcome back!
        </div>

        <div className="bg-[#FFF7EC] border-4 border-[#111] shadow-[8px_8px_0_0_#111] mt-3">
          {/* Header */}
          <div className="bg-[#FF2D55] text-white border-b-4 border-[#111] px-5 py-4 flex items-center gap-3">
            <div className="bg-[#FFE600] text-[#111] border-[3px] border-[#111] p-1.5 shadow-[3px_3px_0_0_#111]">
              <IoIosLock size={22} />
            </div>
            <h1 className="text-3xl uppercase tracking-wide" style={ANTON}>
              {formState === 0 ? "Login" : "Register"} to Let'sMeet
            </h1>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Tabs */}
            <div className="flex gap-3" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={formState === 0}
                onClick={() => setFormState(0)}
                className={tabClass(formState === 0)}
                style={ANTON}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={formState === 1}
                onClick={() => setFormState(1)}
                className={tabClass(formState === 1)}
                style={ANTON}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formState === 1 && (
                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Full name
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    ref={fullNameRef}
                    className={inputClass}
                    placeholder="Full name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label htmlFor="username" className={labelClass}>
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  ref={usernameRef}
                  className={inputClass}
                  placeholder="Username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  className={inputClass}
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="bg-[#FFE600] border-[3px] border-[#111] shadow-[3px_3px_0_0_#111] px-3 py-2 text-sm font-bold"
                >
                  ⚠ {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-[#3FE0B5] hover:bg-[#33cfa4] text-[#111] border-[3px] border-[#111] shadow-[4px_4px_0_0_#111] hover:shadow-[2px_2px_0_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all py-3 uppercase text-xl cursor-pointer"
                style={{ ...ANTON, letterSpacing: 1 }}
              >
                Submit
              </button>

              <p className="text-center text-sm font-bold pt-1">
                Or{" "}
                <Link
                  to="/"
                  className="underline decoration-[3px] decoration-[#FF3EA5] underline-offset-4 hover:text-[#FF2D55]"
                >
                  go to home page
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;