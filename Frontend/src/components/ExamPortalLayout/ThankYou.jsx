import React from "react";
import { Link } from "react-router-dom";

export default function ThankYou() {
  return (
    <div className="min-h-screen w-full bg-purple-100 p-8 flex justify-center items-center">
      <div className="bg-white rounded-2xl shadow-2xl p-16 text-center">
        <h2 className="text-3xl font-bold text-purple-700 mb-4">Thank You!</h2>
        <p className="text-lg text-gray-700">
          Your test has been successfully submitted.
        </p>
        <Link to="/dashboard">
          <button className="mt-8 px-6 py-3 rounded-lg bg-purple-600 text-white font-medium hover:bg-purple-700">
            Back to Dashboard
          </button>
        </Link>
      </div>
    </div>
  );
}
