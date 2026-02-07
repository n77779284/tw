import React from "react";
import { motion } from "framer-motion";

function Nodatafound() {
  return (
    <div className="flex flex-col items-center justify-center   h-full text-center px-4 ">
      {/* Animated Icon */}
      <motion.div
        initial={{ scale: 0, rotate: -180, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
        className="mb-6"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-24 h-24 text-maincolor"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.75 9.75h.008v.008H9.75V9.75zm4.5 0h.008v.008h-.008V9.75zM9.75 14.25h.008v.008H9.75v-.008zm4.5 0h.008v.008h-.008v-.008z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring" }}
        className="text-3xl md:text-4xl font-bold text-gray-800 mb-3"
      >
        No Data Found
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-gray-500 max-w-md"
      >
        We couldn’t find any results. 
      </motion.p>

    
    </div>
  );
}

export default Nodatafound;
