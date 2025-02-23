import React from "react";
import Button from "../HomeUI/Button";
import valuesec1 from "../../assets/valuesec1.png";
import valuesec2 from "../../assets/valuesec2.png";
import valuesec3 from "../../assets/valuesec3.png";
import valuesec4 from "../../assets/valuesec4.png";
import { Link } from "react-router-dom";

import { IoIosArrowForward } from "react-icons/io";

const ValuePropositionSection = () => {
  return (
    <section className="pb-8 px-4 bg-white">
      <div className="max-w-[90%] lg:max-w-[60%] mx-auto text-left">
        <div className="lg:flex lg:flex-row-reverse justify-start gap-6 lg:py-10 lg:my-0 my-6 border-b border-b-gray-100">
          <img
            src={valuesec1}
            className=" mx-auto rounded-2xl lg:w-[60%] object-contain"
            alt=""
          />
          <div className="mx-auto rounded-2xl lg:w-[40%]">
            <h2 className="md:text-2xl font-bold text-gray-900 my-6">
              Why SpendXP is Your Perfect Financial Partner
            </h2>
            <p className="text-xs md:text-base popping-font text-gray-700 mb-4 text-justify">
              SpendXP empowers you to take charge of your financial journey.
              With real-time expense tracking, actionable insights, and
              personalized saving tips, you can make informed decisions and
              achieve your financial goals effortlessly.
            </p>
          </div>
        </div>

        <div className="lg:flex justify-start gap-6 lg:py-10 my-6 lg:my-0 border-b border-b-gray-100">
          <img
            src={valuesec4}
            className=" mx-auto rounded-2xl lg:w-[60%] object-contain"
            alt="Set realistic budgets and stick to them"
          />
          <div className=" mx-auto rounded-2xl lg:w-[40%]">
            <h2 className=" md:text-2xl font-bold text-gray-900 my-6">
              Set realistic budgets and stick to them.
            </h2>
            <p className="text-xs md:text-base text-gray-700 mb-4 text-justify">
              SpendXP helps you create budgets that fit your lifestyle and
              financial goals. With easy-to-use budgeting tools, you can set
              realistic spending limits and track your progress in real time.
            </p>
          </div>
        </div>
        {/* <p className="font-bold text-2xl my-6">
            Track and categorize expenses automatically.
          </p> */}
        {/* <p className="font-bold text-2xl my-6">
            Visualize spending patterns to uncover hidden habits.
          </p> */}
        <div className="lg:flex lg:flex-row-reverse justify-start gap-6 lg:py-10 lg:my-0 my-6 border-b border-b-gray-100">
          <img
            src={valuesec3}
            className=" mx-auto rounded-2xl lg:w-[60%] object-contain"
            alt="Set realistic budgets and stick to them"
          />
          <div className=" mx-auto rounded-2xl lg:w-[40%]">
            <h2 className="md:text-2xl font-bold text-gray-900 my-6">
              Receive personalized advice to save smarter.
            </h2>
            <p className="text-xs md:text-base text-gray-700 mb-4 text-justify">
              Say goodbye to generic saving tips! SpendXP provides tailored
              recommendations based on your spending habits and financial goals.
              Stay on top of your savings and reach your financial milestones
              faster with tailored guidance.
            </p>
          </div>
        </div>
        <Link to="/signin">
          <Button className="flex justify-between items-center gap-1 px-4 py-2 mx-auto text-base font-semibold text-[#084757] bg-[#FFE379] mt-8">
            Join SpendXP Today
            <span>
              <IoIosArrowForward />
            </span>
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default ValuePropositionSection;
