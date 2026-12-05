import React from "react";
import Navbar from "../components/Navbar.jsx";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-black w-full min-h-screen flex flex-col px-6 md:px-10">
      <Navbar />

      <main className="flex-1 flex items-center">
        <div className="w-full flex flex-col md:flex-row justify-between items-center gap-12 py-10">
          {/* Left */}
          <div className="w-full md:w-1/2 flex flex-col items-center md:items-start gap-4 text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight text-white">
              <span className="text-blue-500">Connect</span> with clarity.
              <br />
              Meet from anywhere.
            </h1>

            <p className="text-lg md:text-xl text-gray-400 max-w-md">
              Secure, fast, and reliable video meetings built with modern tech.
            </p>

            <button
              type="button"
              onClick={() => navigate("/create-room")}
              className="mt-2 text-xl border-2 border-blue-200 rounded-2xl hover:border-blue-500 px-7 py-3 text-blue-200 hover:text-white transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Get Started
            </button>
          </div>

          {/* Right */}
          <div className="w-full md:w-1/2 flex justify-center">
            <img
              src="/assets/ZOOM.PNG"
              alt="Preview of the video meeting app"
              draggable={false}
              className="w-full max-w-md md:max-w-none object-contain select-none"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;