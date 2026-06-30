import React from "react";

// ... (Add IconArrowLeft and IconArrowRight SVG components here if you use them) ...
const IconArrowLeft = () => (
  <svg
    className="w-5 h-5 mr-2"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M10 19l-7-7m0 0l7-7m-7 7h18"
    ></path>
  </svg>
);
const IconArrowRight = () => (
  <svg
    className="w-5 h-5 ml-2"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M14 5l7 7m0 0l-7 7m7-7H3"
    ></path>
  </svg>
);

export default function NavigationButtons({
  onNext,
  onPrev,
  onSkip,
  disablePrev,
  disableNext,
}) {
  const buttonBaseStyle =
    "flex items-center justify-center px-4 py-2 rounded-3xl font-medium transition-all text-sm";
  const enabledStyle =
    "bg-gray-300 text-gray-700 hover:bg-gray-200 cursor-pointer";
  const disabledStyle = "bg-gray-100 text-gray-400 cursor-not-allowed";

  return (
    <div className="flex justify-between items-center">
      {/* Left-side buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={onPrev}
          disabled={disablePrev}
          className={`${buttonBaseStyle} ${
            disablePrev ? disabledStyle : enabledStyle
          }`}
        >
          <IconArrowLeft />
          Previous
        </button>
        <button
          onClick={onNext}
          disabled={disableNext}
          className={`${buttonBaseStyle} cursor-pointer ${
            disableNext ? disabledStyle : enabledStyle
          }`}
        >
          Next
          <IconArrowRight />
        </button>
      </div>
      <div>
        <button
          onClick={onSkip}
          className={`${buttonBaseStyle} cursor-pointer bg-orange-100 text-orange-600 font-bold border-2 rounded-full border-orange-300 hover:text-white hover:border-orange-500 hover:bg-orange-500 hover:scale-110 `}
        >
          Skip
        </button>
      </div>
    </div>
  );
}
