import React from 'react';
import { FaDesktop, FaMobileAlt } from 'react-icons/fa';

const DeviceBlocker = () => {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex flex-col items-center justify-center z-50 p-4">
      <div className="text-center text-white max-w-md">
        <FaDesktop className="text-6xl text-red-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
        <p className="text-lg mb-2">
          This exam portal is designed for desktop and laptop devices to ensure the best experience and security.
        </p>
        <p className="text-md text-gray-400">
          Please switch to a computer to continue.
        </p>
        <div className="flex justify-center items-center mt-8 text-gray-500">
          <FaMobileAlt className="mr-2" />
          <span>You appear to be on a mobile or tablet device.</span>
        </div>
      </div>
    </div>
  );
};

export default DeviceBlocker;
