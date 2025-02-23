import React, { useState } from "react";
import Button from "../HomeUI/Button";
import { IoIosArrowForward } from "react-icons/io";
import appIllustration from "../../assets/app-illustration.jpg";
import { Link } from "react-router-dom";

const HeroSection = () => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <section className="flex flex-col lg:flex-row lg:justify-around xm:flex-row items-center text-center md:justify-between py-12 px-4 bg-[#003F51] rounded-2xl mt-2 max-w-[95%] mx-auto bg-gradient-to-br to-[#FFE379]/9 relative overflow-hidden min-h-[332px]">
      <div className="flex flex-col items-center text-center">
        <h1 className="text-2xl md:text-3xl font-normal text-white mb-4">
          Track Your Spending, Save More
        </h1>
        <p className="text-base text-gray-400 mb-6">
          Discover where your money goes and get tips to improve your savings.
        </p>
        <Link to="/signin">
          <Button className="flex justify-between items-center gap-1 px-4 py-2 text-base font-semibold text-[#084757] bg-[#FFE379]">
            Get Started Free
            <span>
              <IoIosArrowForward />
            </span>
          </Button>
        </Link>
      </div>
      <div className="mt-6 w-[80%] md:w-[50%] md:ml-4 relative">
        {/* Skeleton Loader (Hidden when image loads) */}
        {!isImageLoaded && (
          <div className="absolute inset-0 bg-gray-200 rounded-2xl animate-pulse" />
        )}

        {/* Lazy-Loaded Image */}
        <img
          src={appIllustration}
          alt="App Illustration"
          loading="lazy"
          className={`w-full rounded-2xl md:relative md:top-0 transition-opacity duration-300 ${
            isImageLoaded ? "opacity-100" : "opacity-0"
          }`}
          onLoad={() => setIsImageLoaded(true)}
          onError={(e) => {
            e.target.style.display = "none"; // Hide on error
            setIsImageLoaded(true); // Stop pulsating even if error occurs
          }}
        />
      </div>
    </section>
  );
};

export default HeroSection;
