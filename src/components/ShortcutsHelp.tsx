import React from "react";
import { X, Keyboard, ArrowLeftRight, Space, Navigation, Notebook, Bookmark } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsHelp: React.FC<ShortcutsHelpProps> = ({ isOpen, onClose }) => {
  const shortcuts = [
    { keys: ["Space"], description: "Pause / Play Video", icon: Space },
    { keys: ["←", "→"], description: "Seek Back / Forward 5 seconds", icon: ArrowLeftRight },
    { keys: ["N"], description: "Next Lecture", icon: Navigation },
    { keys: ["P"], description: "Previous Lecture", icon: Navigation },
    { keys: ["Ctrl", "B"], description: "Quick Bookmark at timestamp", icon: Bookmark },
    { keys: ["Ctrl", "N"], description: "Focus Note-Taking editor", icon: Notebook },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 dark:border-gray-700 p-6 z-10 overflow-hidden relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-[#FF6B00]/10 text-[#FF6B00] rounded-lg">
                  <Keyboard className="h-5 w-5" />
                </div>
                <h3 className="font-sans font-bold text-gray-900 dark:text-white text-base">
                  Keyboard Shortcuts
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* List */}
            <div className="py-4 space-y-3.5 max-h-[60vh] overflow-y-auto">
              {shortcuts.map((s, idx) => {
                const Icon = s.icon;
                return (
                  <div key={idx} className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-3">
                      <Icon className="h-4.5 w-4.5 text-gray-400 dark:text-gray-500" />
                      <span className="font-sans text-sm text-gray-600 dark:text-gray-300">
                        {s.description}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {s.keys.map((k, kIdx) => (
                        <React.Fragment key={kIdx}>
                          {kIdx > 0 && <span className="text-gray-300 dark:text-gray-600 font-mono text-xs">+</span>}
                          <kbd className="font-mono text-[11px] font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded text-gray-700 dark:text-gray-300 shadow-sm leading-none">
                            {k}
                          </kbd>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700 text-center">
              <p className="font-sans text-xs text-gray-400 dark:text-gray-500">
                Press anywhere outside or ESC key to close.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
