import React, { useState } from "react";
import Button from "../HomeUI/Button";
import { IoIosArrowForward } from "react-icons/io";
import appIllustration from "../../assets/app-illustration.jpg";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const HeroSection = () => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  // Animation variants
  const textVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };
  const buttonVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, delay: 0.2 },
    },
  };
  const imageVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, delay: 0.4 } },
  };

  return (
    <section className="relative py-16 px-6 bg-[#003F51] rounded-3xl mt-4 max-w-[95%] mx-auto bg-gradient-to-br to-[#FFE379]/10 overflow-hidden min-h-[400px] shadow-2xl">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-12 max-w-7xl mx-auto">
        {/* Text Content */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={textVariants}
          className="lg:w-1/2 text-center lg:text-left"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Master Your Finances with SpendXP
          </h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-md mx-auto lg:mx-0">
            Gain clarity on your spending and unlock personalized strategies to
            grow your savings effortlessly.
          </p>
          <motion.div variants={buttonVariants}>
            <Link to="/signup">
              <Button className="inline-flex items-center gap-2 px-8 py-3 text-lg font-semibold text-[#084757] bg-[#FFE379] rounded-full hover:bg-[#FFD94C] transition-colors duration-200 shadow-md">
                Start Saving Now
                <IoIosArrowForward />
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Image with Lazy Loading */}
        <motion.div
          initial="hidden"
          animate={isImageLoaded ? "visible" : "hidden"}
          variants={imageVariants}
          className="lg:w-1/2 relative"
        >
          {!isImageLoaded && (
            <div className="absolute inset-0 bg-gray-300 rounded-2xl animate-pulse" />
          )}
          <img
            src={appIllustration}
            alt="SpendXP App Preview"
            loading="lazy"
            className={`w-full max-w-md mx-auto rounded-2xl shadow-lg transition-opacity duration-300 ${
              isImageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setIsImageLoaded(true)}
            onError={(e) => {
              e.target.style.display = "none";
              setIsImageLoaded(true);
            }}
          />
        </motion.div>
      </div>

      {/* Decorative Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#003F51]/80 to-transparent pointer-events-none" />
    </section>
  );
};

export default HeroSection;
