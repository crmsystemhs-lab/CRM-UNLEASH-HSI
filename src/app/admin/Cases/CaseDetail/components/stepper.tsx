import type { TCaseDB } from "../../Dashboard/tableComponents/caseDB.type";

type Props = {
  caseDetails: TCaseDB | null;
};

export default function stepper({ caseDetails }: Props) {
    const steps = ["New", "To Do", "In Progress", "Resolved"];
    const currentIndex = steps.indexOf(caseDetails?.status || "New");

    return (
        <div className="flex items-center mb-6 w-full">
            {steps.map((step, idx) => (
            <div key={step} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-2 shrink-0">
                <div
                    className={`rounded-full w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-white font-bold text-sm sm:text-base ${
                    idx <= currentIndex ? "bg-green-500" : "bg-gray-300 dark:bg-[#393053]"
                    }`}
                >
                    {idx + 1}
                </div>
                <span
                    className={`hidden sm:inline font-semibold text-sm ${
                    idx <= currentIndex
                        ? "text-green-600 dark:text-green-400"
                        : "text-gray-400 dark:text-[#9d8fc4]"
                    }`}
                >
                    {step}
                </span>
                </div>
                {idx < 3 && (
                <div
                    className={`flex-1 h-1 mx-1 sm:mx-3 rounded ${
                    idx <= currentIndex ? "bg-green-500" : "bg-gray-300 dark:bg-[#393053]"
                    }`}
                />
                )}
            </div>
            ))}
        </div>
    )
}