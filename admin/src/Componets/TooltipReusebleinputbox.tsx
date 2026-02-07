import React from "react";

const TooltipReusebleinputbox: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => {
  return (
    <div className="relative inline-block group">
      {children}

      {/* Tooltip box */}
      <div className="
        absolute left-1/2   ml-[4rem] bottom-full
        -translate-x-1/2
        max-w-[400px] w-max px-3 py-2
        text-white text-sm font-medium
        rounded-lg bggradient shadow-lg
        opacity-0 scale-90
        group-hover:opacity-100 group-hover:scale-100
        transition-all duration-300
        pointer-events-none
        whitespace-normal break-words
        z-[9999]
      ">
        {text}

        {/* Arrow */}
        <div className="
          absolute left-1/2 ml-[-4rem] top-full
          -translate-x-1/2 w-2 h-2
          bg-gray-900 rotate-45
        " />
      </div>
    </div>
  );
};

export default TooltipReusebleinputbox;
