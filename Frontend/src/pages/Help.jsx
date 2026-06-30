import React, { useState } from "react";
import {
  FaLaptopCode,
  FaExclamationTriangle,
  FaChevronDown,
} from "react-icons/fa";
import { FaListCheck } from "react-icons/fa6";

// Reusable Accordion Item Component
function AccordionItem({ title, icon, children, isOpen, onToggle }) {
  return (
    <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-900/60 backdrop-blur-md text-white shadow-lg">
      <button
        onClick={onToggle}
        className="w-full group flex justify-between items-center p-5 hover:bg-slate-800/60 transition-all duration-300 cursor-pointer"
      >
        <div className="flex items-center space-x-3">
          {/* Vibrant cyan icon */}
          <span className="text-cyan-400 text-xl group-hover:text-cyan-300">
            {icon}
          </span>
          <span className="font-semibold text-slate-200 group-hover:text-white">
            {title}
          </span>
        </div>
        <FaChevronDown
          className={`text-cyan-400 transform transition-transform duration-300 ${
            isOpen ? "rotate-180 text-cyan-300" : ""
          }`}
        />
      </button>
      {isOpen && (
        <div className="p-5 border-t border-slate-800 bg-slate-950/20">
          <ul className="list-disc list-inside space-y-2.5 text-sm text-slate-450">
            {children}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function Help() {
  const [openItem, setOpenItem] = useState(null); // State to track which item is open

  const handleToggle = (index) => {
    setOpenItem(openItem === index ? null : index);
  };

  return (
    <div className="min-h-screen w-full bg-[#051424] p-4 md:p-8 md:pt-30 flex items-center justify-center">
      <div className="max-w-3xl w-full mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-cyan-400">Cortex Help Center</h1>
          <p className="text-slate-450 mt-1">
            Find instructions and solutions here.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          <AccordionItem
            title="Before the Test"
            icon={<FaListCheck />}
            isOpen={openItem === 1}
            onToggle={() => handleToggle(1)}
          >
            <li>Ensure you have a stable internet connection.</li>
            <li>Use a modern web browser (Chrome, Firefox, Safari).</li>
            <li>Close all other applications and browser tabs.</li>
          </AccordionItem>

          <AccordionItem
            title="During the Test"
            icon={<FaLaptopCode />}
            isOpen={openItem === 2}
            onToggle={() => handleToggle(2)}
          >
            <li>Do not refresh the page. This may submit your test.</li>
            <li>
              Keep an eye on the timer. The test submits when time runs out.
            </li>
            <li>Use the "Skip" button to mark a question for review.</li>
            <li>Use the question palette to navigate to any question.</li>
          </AccordionItem>

          <AccordionItem
            title="Handling Issues"
            icon={<FaExclamationTriangle />}
            isOpen={openItem === 3}
            onToggle={() => handleToggle(3)}
          >
            <li>
              <strong>Internet Loss:</strong> Reconnect quickly. The timer will
              continue to run, but your answers are saved.
            </li>
            <li>
              <strong>Accidental Submission:</strong> You cannot re-enter a
              submitted test. Be careful.
            </li>
            <li>
              <strong>Other Issues:</strong> Contact your exam administrator
              immediately.
            </li>
          </AccordionItem>
        </div>
      </div>
    </div>
  );
}
