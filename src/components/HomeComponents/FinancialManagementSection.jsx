import React from "react";
import Button from "../HomeUI/Button";
import { IoIosArrowForward } from "react-icons/io";
import { Link } from "react-router-dom";

const FinancialManagementSection = () => {
  return (
    <section className="py-8 px-4 bg-gray-50 w-full">
      <div className="md:max-w-[80%] mx-auto text-center  rounded-2xl px-4 py-10 md:p-20 bg-[#003F51] bg-gradient-to-br to-[#FFE379]/9">
        <h2 className="text-xl md:text-2xl text-white mb-6">
          Your Financial Management Simplified
        </h2>
        <p className=" mb-6 text-gray-400">
          SpendXP offers tools to manage your finances effortlessly.
        </p>
        <Link to="/signin">
          <Button className="flex justify-between items-center gap-1 px-4 py-2 text-base font-semibold text-[#084757] bg-[#FFE379] mx-auto">
            Start Saving Now
            <span>
              <IoIosArrowForward />
            </span>
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default FinancialManagementSection;
