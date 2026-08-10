import React from "react";
import type { Project, WorkflowState } from "../../../../types";
import type { KanbanBoardItem, KanbanSwimlaneData } from "./types";

const getRgbaColor = (hex: string = "#737686", alpha: number) => {
  const cleanHex = hex.replace("#", "");
  let r = 115;
  let g = 118;
  let b = 134;

  if (cleanHex.length === 3) {
    r = parseInt(cleanHex[0] + cleanHex[0], 16);
    g = parseInt(cleanHex[1] + cleanHex[1], 16);
    b = parseInt(cleanHex[2] + cleanHex[2], 16);
  } else if (cleanHex.length === 6) {
    r = parseInt(cleanHex.slice(0, 2), 16);
    g = parseInt(cleanHex.slice(2, 4), 16);
    b = parseInt(cleanHex.slice(4, 6), 16);
  }

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

interface KanbanSwimlaneProps {
  lane: KanbanSwimlaneData;
  states: WorkflowState[];
  selectedProject: Project;
  isCollapsed: boolean;
  onToggleLane: () => void;
  onDrop: (e: React.DragEvent, statusId: string) => void;
  onCreateTask: () => void;
  onCreateBug: () => void;
  renderIssueCard: (item: KanbanBoardItem) => React.ReactNode;
}

export const KanbanSwimlane: React.FC<KanbanSwimlaneProps> = ({
  lane,
  states,
  selectedProject,
  isCollapsed,
  onToggleLane,
  onDrop,
  onCreateTask,
  onCreateBug,
  renderIssueCard,
}) => {
  const canCreate = lane.type === "story" && lane.story && selectedProject.role !== "viewer";

  return (
    <div className="flex flex-col border-b border-outline-variant/40 group bg-surface-container-lowest">
      <div
        className="sticky left-0 px-4 py-3 border-b border-outline-variant/40 flex justify-between items-center w-full z-0 hover:bg-surface-container-low transition-colors cursor-pointer"
        onClick={onToggleLane}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            className="text-on-surface-variant hover:text-on-surface transition-colors focus:outline-none"
          >
            <span
              className="material-symbols-outlined transition-transform duration-200 text-lg"
              style={{ transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)" }}
            >
              expand_more
            </span>
          </button>
          {lane.type === "story" && lane.story ? (
            <div className="flex items-center gap-3 min-w-0">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200 shadow-sm">
                Story
              </span>
              <span className="font-bold text-on-surface text-sm flex items-center gap-2 min-w-0">
                <span className="font-mono text-outline shrink-0">{lane.story.storyKey}</span>
                <span className="text-on-surface truncate">{lane.story.title}</span>
              </span>
              <span className="text-xs font-mono font-medium text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full shrink-0">
                {lane.items.length} issues
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 shadow-sm">
                Unparented
              </span>
              <span className="font-bold text-on-surface text-sm text-on-surface-variant">
                Công việc lẻ (Không thuộc Story)
              </span>
              <span className="text-xs font-mono font-medium text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full">
                {lane.items.length} issues
              </span>
            </div>
          )}
        </div>

        {canCreate && (
          <div
            className="flex gap-2 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCreateTask}
              className="px-2.5 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded text-xs font-bold border border-blue-200 flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              Task
            </button>
            <button
              type="button"
              onClick={onCreateBug}
              className="px-2.5 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded text-xs font-bold border border-red-200 flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              Bug
            </button>
          </div>
        )}
      </div>

      {!isCollapsed && (
        <div className="flex min-h-[160px] bg-surface-container-lowest/50">
          {[...states].sort((a, b) => a.position - b.position).map((state, index) => {
            const columnItems = lane.items.filter((item) => item.statusId === state.id);
            return (
              <div
                key={state.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => onDrop(e, state.id)}
                className={`flex-1 min-w-[280px] flex-shrink-0 p-3.5 flex flex-col gap-3 transition-all duration-200 ${
                  index === 0 ? "sticky left-0 z-[1]" : ""
                }`}
                style={{
                  backgroundColor: getRgbaColor(state.color || undefined, 0.18),
                  borderRight: "1px solid rgba(148, 163, 184, 0.3)",
                }}
              >
                <div className="flex items-center justify-between border-b border-outline-variant/30 pb-2 mb-0.5 shrink-0 select-none">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: state.color || "#737686" }}
                    ></span>
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider truncate">
                      {state.name}
                    </span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded-full bg-surface-container-high text-[10px] text-on-surface-variant font-mono font-bold shrink-0">
                    {columnItems.length}
                  </span>
                </div>



                <div className="flex flex-col gap-2.5 flex-1">
                  {columnItems.map((item) => (
                    <React.Fragment key={item.id}>{renderIssueCard(item)}</React.Fragment>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
