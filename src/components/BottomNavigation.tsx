import React from "react";
import { useAppStore } from "../context/AppContext";
import { Home, BookOpen, History, Bookmark, Settings } from "lucide-react";

export const BottomNavigation: React.FC = () => {
  const { currentTab, setCurrentTab, activeCourseId } = useAppStore();

  const navItems = [
    { id: "home", label: "Home", icon: Home, disabled: false },
    { id: "study", label: "Study", icon: BookOpen, disabled: !activeCourseId },
    { id: "history", label: "History", icon: History, disabled: false },
    { id: "bookmarks", label: "Saved", icon: Bookmark, disabled: false },
    { id: "settings", label: "Settings", icon: Settings, disabled: false },
  ] as const;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 pb-safe z-30 shadow-lg">
      <nav className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => !item.disabled && setCurrentTab(item.id)}
              disabled={item.disabled}
              id={`mobile-nav-${item.id}`}
              className={`flex flex-col items-center justify-center w-16 py-1 transition-all ${
                isActive
                  ? "text-[#FF6B00] font-medium scale-105"
                  : item.disabled
                  ? "opacity-30 cursor-not-allowed text-gray-400 dark:text-gray-600"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-sans mt-1 tracking-tight truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
