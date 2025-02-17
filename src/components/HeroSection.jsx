import React from "react";
import Button from "./ui/Button";
import { IoIosArrowForward } from "react-icons/io";

const HeroSection = () => {
  return (
    <section className="flex flex-col items-center text-center py-12 px-4 bg-[#003F51] rounded-2xl mt-2 max-w-[95%] mx-auto bg-gradient-to-br to-[#FFE379]/9">
      <h1 className="text-3xl font-normal text-white mb-4">
        Track Your Spending, Save More
      </h1>
      <p className="text-base text-gray-400 mb-6">
        Discover where your money goes and get tips to improve your savings.
      </p>
      <Button className="flex justify-between items-center gap-1 px-4 py-2 text-base font-semibold text-[#084757] bg-[#FFE379]">
        Get Started Free
        <span>
          <IoIosArrowForward />
        </span>
      </Button>
      <img
        src="/path-to-illustration.png"
        alt="App Illustration"
        className="mt-6 max-w-xs w-full"
      />
    </section>
  );
};

export default HeroSection;
