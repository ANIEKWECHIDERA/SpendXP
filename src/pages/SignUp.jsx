import React from "react";
import Card from "../components/ui/Card";
import CardContent from "../components/ui/CardContent";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { Link } from "react-router-dom";
const SignUp = () => {
  return (
    <>
      <header className="flex justify-between  items-center px-4 py-4 bg-[#003F51] shadow-md h-full sticky top-0 z-20">
        <div className="text-xl font-bold text-white">
          {" "}
          <Link to="/">SpendXP</Link>
        </div>
      </header>
      <div className="flex justify-center items-center min-h-screen ">
        <Card className="max-w-[90%] sm:max-w-md p-6 bg-white rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold text-center text-teal-800 mb-6">
            Create Your SpendXP Account
          </h2>
          <CardContent>
            <form className="space-y-4">
              <Input
                type="text"
                placeholder="Full Name"
                className="w-full p-3 border rounded-md focus:outline-none focus:ring focus:ring-teal-400"
              />
              <Input
                type="email"
                placeholder="Email Address"
                className="w-full p-3 border rounded-md focus:outline-none focus:ring focus:ring-teal-400"
              />
              <Input
                type="password"
                placeholder="Password"
                className="w-full p-3 border rounded-md focus:outline-none focus:ring focus:ring-teal-400"
              />
              <Button className="w-full bg-teal-600 text-white p-3 rounded-md hover:bg-teal-700">
                Sign Up
              </Button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-4">
              Already have an account?{" "}
              <Link to="/signin" className="text-teal-700 hover:underline">
                Sign In
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default SignUp;
