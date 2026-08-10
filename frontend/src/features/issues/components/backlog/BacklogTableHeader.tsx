import React from "react";

interface BacklogTableHeaderProps {
  epicCount: number;
  storyCount: number;
  taskCount: number;
  onCreateEpic: () => void;
}

export const BacklogTableHeader: React.FC<BacklogTableHeaderProps> = ({
  epicCount,
  storyCount,
  taskCount,
  onCreateEpic,
}) => (
  <>
    <div className="flex items-center justify-between px-5 py-2.5 bg-surface-container-lowest border-b border-outline-variant/60 shrink-0 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full border border-outline-variant/40">
          Backlog
        </span>
        <span className="text-[12px] text-on-surface-variant truncate">
          {epicCount} epics · {storyCount} stories · {taskCount} tasks
        </span>
      </div>
      <button
        onClick={onCreateEpic}
        className="px-3 py-1.5 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200/70 rounded-lg text-[12px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
      >
        <span className="material-symbols-outlined text-[14px]">add</span>Epic
      </button>
    </div>

    <div className="grid grid-cols-[minmax(0,1fr)_84px_92px_120px] items-center gap-2 px-4 py-1.5 bg-surface-container/50 border-b border-outline-variant/30 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant shrink-0">
      <span>Issue</span>
      <span>Priority</span>
      <span>Status</span>
      <span />
    </div>
  </>
);

