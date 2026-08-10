import React from "react";
import type { Member, WorkflowState } from "../../../../types";
import type { KanbanBoardItem } from "./types";

interface KanbanIssueCardProps {
  item: KanbanBoardItem;
  members: Member[];
  states: WorkflowState[];
  onDragStart: (e: React.DragEvent, id: string, type: "task" | "bug") => void;
  onOpen: (item: KanbanBoardItem) => void;
}

export const KanbanIssueCard: React.FC<KanbanIssueCardProps> = ({
  item,
  members,
  states,
  onDragStart,
  onOpen,
}) => {
  const assignee = item.assigneeId
    ? members.find((member) => member.userId === item.assigneeId)
    : null;
  const assigneeInitial = assignee
    ? assignee.user.fullName.charAt(0).toUpperCase()
    : "--";
  const doneCount =
    item.subtasks?.filter(
      (subtask: any) =>
        states.find((state) => state.id === subtask.statusId)?.category === "DONE"
    ).length || 0;

  return (
    <div
      draggable="true"
      onDragStart={(e) => onDragStart(e, item.id, item.type)}
      onClick={() => onOpen(item)}
      className="group bg-white border border-outline-variant/60 hover:border-primary/50 hover:shadow-md rounded-xl pt-3 pb-3 pr-3 pl-4 cursor-grab active:cursor-grabbing transition-all duration-200 flex flex-col gap-2.5 relative overflow-hidden"
    >
      <div
        className={`absolute top-0 left-0 w-1.5 h-full ${
          item.type === "task" ? "bg-blue-500" : "bg-red-500"
        }`}
      ></div>

      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono-sm text-mono-sm text-on-surface-variant font-medium tracking-wide">
              {item.key}
            </span>
          </div>
          <h4 className="font-body-sm text-body-sm text-on-surface font-semibold line-clamp-2 leading-snug">
            {item.title}
          </h4>
        </div>
        <div
          className="w-6 h-6 rounded-full bg-surface-container-high border border-outline-variant/50 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-on-surface-variant uppercase shadow-sm"
          title={assignee ? assignee.user.fullName : "Chưa phân công"}
        >
          {assigneeInitial}
        </div>
      </div>

      {item.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {item.labels.map((label, index) => (
            <span
              key={`${item.id}-${index}`}
              className="px-1.5 py-0.5 bg-surface-container-low text-on-surface-variant text-[9px] rounded font-medium border border-outline-variant/50"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-2">
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
              item.type === "task"
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {item.type}
          </span>
          {item.type === "bug" && item.severity && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border bg-red-50 text-red-700 border-red-200">
              {item.severity}
            </span>
          )}
          {!!item.subtasks?.length && (
            <span className="flex items-center gap-0.5 text-[10px] text-on-surface-variant font-bold">
              <span className="material-symbols-outlined text-[12px]">checklist</span>
              {doneCount}/{item.subtasks.length}
            </span>
          )}
        </div>

        <span
          className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
            item.priority === "critical" || item.priority === "high"
              ? "bg-red-50 text-red-700 border-red-200"
              : item.priority === "low"
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-blue-50 text-blue-700 border-blue-200"
          }`}
        >
          {item.priority === "critical"
            ? "Critical"
            : item.priority === "high"
            ? "High"
            : item.priority === "low"
            ? "Low"
            : "Medium"}
        </span>
      </div>
    </div>
  );
};
