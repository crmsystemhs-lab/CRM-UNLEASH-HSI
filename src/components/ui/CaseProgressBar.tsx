import React from "react";

export type CaseProgressBarProps = {
  steps: string[];
  currentStep: number;
};

export const CaseProgressBar: React.FC<CaseProgressBarProps> = ({ steps, currentStep }) => (
  <div className="flex items-center mb-6 w-full">
    {steps.map((step, idx) => (
      <div key={step} className="flex items-center flex-1 last:flex-none">
        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`rounded-full w-9 h-9 flex items-center justify-center text-white font-bold text-base ${
              idx === currentStep ? "bg-green-500" : "bg-gray-300 dark:bg-[#393053]"
            }`}
          >
            {idx + 1}
          </div>
          <span
            className={`font-semibold text-sm ${
              idx === currentStep ? "text-green-600 dark:text-green-400" : "text-gray-400 dark:text-[#9d8fc4]"
            }`}
          >
            {step}
          </span>
        </div>
        {idx < steps.length - 1 && (
          <div
            className={`flex-1 h-1 mx-3 rounded ${
              idx === currentStep ? "bg-green-500" : "bg-gray-300 dark:bg-[#393053]"
            }`}
          />
        )}
      </div>
    ))}
  </div>
);
