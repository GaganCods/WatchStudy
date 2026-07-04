import React from "react";
import { Lecture } from "../types";
import { CheckCircle2, Play, Circle, Flame } from "lucide-react";

interface LectureListProps {
  lectures: Lecture[];
  activeLectureId: string | null;
  onSelectLecture: (lecture: Lecture) => void;
  onToggleComplete: (lectureId: string) => void;
}

export const LectureList: React.FC<LectureListProps> = ({
  lectures,
  activeLectureId,
  onSelectLecture,
  onToggleComplete,
}) => {
  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-[#FF6B00]" />
          <h3 className="font-sans font-bold text-gray-900 dark:text-white text-sm">
            Course Lectures ({lectures.length})
          </h3>
        </div>
        <div className="font-mono text-[11px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded font-bold">
          {lectures.filter((l) => l.completed).length} / {lectures.length} Done
        </div>
      </div>

      {/* List Container */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/50 p-2 space-y-1">
        {lectures.map((lecture, idx) => {
          const isActive = lecture.id === activeLectureId;
          return (
            <div
              key={lecture.id}
              id={`lecture-item-${lecture.id}`}
              className={`flex gap-3 p-2.5 rounded-xl transition-all duration-150 select-none group relative ${
                isActive
                  ? "bg-gray-50 dark:bg-gray-700/60 border border-gray-100 dark:border-gray-700"
                  : "hover:bg-gray-50/70 dark:hover:bg-gray-700/20 border border-transparent"
              }`}
            >
              {/* Checkbox for Completion */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleComplete(lecture.id);
                }}
                id={`lecture-checkbox-${lecture.id}`}
                className="mt-1 flex items-start text-gray-300 dark:text-gray-600 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] transition-colors self-start shrink-0"
                title={lecture.completed ? "Mark incomplete" : "Mark completed"}
              >
                {lecture.completed ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 fill-green-500/10" />
                ) : (
                  <Circle className="h-5 w-5" />
                )}
              </button>

              {/* Lecture Main Content Block */}
              <div
                onClick={() => onSelectLecture(lecture)}
                className="flex-1 cursor-pointer flex gap-3 min-w-0"
              >
                {/* Thumbnail */}
                <div className="relative w-20 aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-900 shrink-0 border border-gray-100 dark:border-gray-800">
                  <img
                    src={lecture.thumbnail}
                    alt={lecture.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {isActive && (
                    <div className="absolute inset-0 bg-[#FF6B00]/25 flex items-center justify-center backdrop-blur-[1px]">
                      <Play className="h-4 w-4 text-white fill-white" />
                    </div>
                  )}
                  {/* Duration Badge */}
                  <span className="absolute bottom-1 right-1 font-mono text-[9px] bg-black/75 px-1 py-0.5 rounded text-white font-medium">
                    {lecture.duration}
                  </span>
                </div>

                {/* Info Text */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <span className="font-mono text-[10px] text-gray-400 dark:text-gray-500 font-bold block uppercase tracking-wider">
                      Lecture {idx + 1}
                    </span>
                    <h4
                      className={`font-sans text-xs font-medium leading-tight line-clamp-2 mt-0.5 ${
                        isActive
                          ? "text-[#FF6B00] font-semibold"
                          : "text-gray-800 dark:text-gray-200 group-hover:text-[#FF6B00] dark:group-hover:text-[#FF6B00]"
                      }`}
                    >
                      {lecture.title}
                    </h4>
                  </div>

                  {/* Progress bar overlay if active/some progress has happened */}
                  {lecture.progress > 0 && (
                    <div className="mt-1.5">
                      <div className="flex justify-between items-center text-[9px] text-gray-400 dark:text-gray-500 font-mono font-medium mb-0.5">
                        <span>Progress</span>
                        <span>{lecture.progress}%</span>
                      </div>
                      <div className="w-full h-1 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 transition-all duration-300"
                          style={{ width: `${lecture.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
