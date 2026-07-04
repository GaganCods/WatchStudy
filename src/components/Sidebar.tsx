import React from "react";
import { useAppStore } from "../context/AppContext";
import { Home, BookOpen, History, Bookmark, Settings, HelpCircle, GraduationCap } from "lucide-react";
import { motion } from "motion/react";

interface SidebarProps {
  onShowShortcuts: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onShowShortcuts }) => {
  const { currentTab, setCurrentTab, activeCourseId } = useAppStore();

  interface NavItem {
    id: "home" | "study" | "history" | "bookmarks" | "settings";
    label: string;
    icon: any;
    disabled?: boolean;
  }

  const navigationItems: NavItem[] = [
    { id: "home", label: "Home", icon: Home, disabled: false },
    { id: "study", label: "Study Room", icon: BookOpen, disabled: !activeCourseId },
    { id: "history", label: "History", icon: History, disabled: false },
    { id: "bookmarks", label: "Bookmarks", icon: Bookmark, disabled: false },
    { id: "settings", label: "Settings", icon: Settings, disabled: false },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700 h-screen sticky top-0 shrink-0 z-20">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-700 select-none">
        <div className="p-2 bg-[#FF6B00]/10 rounded-xl text-[#FF6B00]">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-sans font-bold text-lg tracking-tight text-gray-900 dark:text-white leading-tight">
            LearnStudy
          </h1>
          <span className="font-mono text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-widest block font-medium">
            v2.0 PRO
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => !item.disabled && setCurrentTab(item.id)}
              disabled={item.disabled}
              id={`sidebar-nav-${item.id}`}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-150 group relative text-left ${
                isActive
                  ? "bg-[#FF6B00] text-white font-medium shadow-md shadow-[#FF6B00]/10"
                  : item.disabled
                  ? "opacity-40 cursor-not-allowed text-gray-400 dark:text-gray-600"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Icon className={`h-5 w-5 shrink-0 ${isActive ? "text-white" : "text-gray-400 dark:text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-200"}`} />
                <span className="font-sans text-sm">{item.label}</span>
              </div>
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="w-1.5 h-6 bg-white rounded-full absolute right-2"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer with Shortcut Help */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-700">
        <button
          onClick={onShowShortcuts}
          id="btn-keyboard-shortcuts"
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl transition-all select-none"
        >
          <HelpCircle className="h-5 w-5 text-gray-400 dark:text-gray-500" />
          <span className="font-sans">Shortcuts Help</span>
          <span className="ml-auto font-mono text-[10px] bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-gray-400 dark:text-gray-500">
            ?
          </span>
        </button>
      </div>
    </aside>
  );
};
