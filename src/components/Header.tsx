import React from "react";
import { useAppStore } from "../context/AppContext";
import { Sun, Moon, Laptop, GraduationCap, Download, Upload } from "lucide-react";

export const Header: React.FC = () => {
  const { theme, setTheme, currentTab, courses, activeCourseId } = useAppStore();

  const getTitle = () => {
    switch (currentTab) {
      case "home":
        return "Distraction-Free Study";
      case "study":
        const activeCourse = courses.find((c) => c.id === activeCourseId);
        return activeCourse ? activeCourse.title : "Study Room";
      case "history":
        return "Your Study Library";
      case "bookmarks":
        return "Smart Bookmarks";
      case "settings":
        return "Settings & Control";
      default:
        return "LearnStudy";
    }
  };

  return (
    <header className="flex items-center justify-between px-4 md:px-8 py-4 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 h-16 sticky top-0 z-10 select-none">
      {/* Title / Left Block */}
      <div className="flex items-center gap-3">
        {/* Mobile Logo block */}
        <div className="flex md:hidden items-center gap-2">
          <div className="p-1.5 bg-[#FF6B00]/10 rounded-lg text-[#FF6B00]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-sans font-bold text-base text-gray-900 dark:text-white">LearnStudy</span>
        </div>

        {/* Desktop Title */}
        <h2 className="hidden md:block font-sans font-semibold text-lg text-gray-800 dark:text-gray-100 truncate max-w-xl">
          {getTitle()}
        </h2>
      </div>

      {/* Controls / Right Block */}
      <div className="flex items-center gap-2">
        {/* Theme Toggler Group */}
        <div className="flex bg-gray-50 dark:bg-gray-900/50 p-1 rounded-xl border border-gray-100 dark:border-gray-700/50">
          <button
            onClick={() => setTheme("light")}
            id="theme-light-btn"
            title="Light Theme"
            className={`p-1.5 rounded-lg transition-all ${
              theme === "light"
                ? "bg-white dark:bg-gray-800 text-[#FF6B00] shadow-sm"
                : "text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            <Sun className="h-4 w-4" />
          </button>
          <button
            onClick={() => setTheme("dark")}
            id="theme-dark-btn"
            title="Dark Theme"
            className={`p-1.5 rounded-lg transition-all ${
              theme === "dark"
                ? "bg-white dark:bg-gray-800 text-[#FF6B00] shadow-sm"
                : "text-gray-400 dark:text-gray-500 hover:text-[#FF6B00] dark:hover:text-[#FF6B00]"
            }`}
          >
            <Moon className="h-4 w-4" />
          </button>
          <button
            onClick={() => setTheme("system")}
            id="theme-system-btn"
            title="System Preference"
            className={`p-1.5 rounded-lg transition-all ${
              theme === "system"
                ? "bg-white dark:bg-gray-800 text-[#FF6B00] shadow-sm"
                : "text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            <Laptop className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
