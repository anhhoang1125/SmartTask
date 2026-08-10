import React from "react";
import type { WorkflowState } from "../../../../types";

interface EditIssueSubtaskListProps {
  subtasks: any[];
  states: WorkflowState[];
  parentTaskId: string;
  onOpenCreateSubtask: (taskId: string) => void;
  onToggleSubtaskStatus: (subtask: any, checked: boolean, parentTaskId: string) => Promise<void>;
  onEditSubtask: (subtask: any, parentTaskId: string) => void;
  onDeleteSubtask: (subtask: any, parentTaskId: string) => Promise<void>;
}

export const EditIssueSubtaskList: React.FC<EditIssueSubtaskListProps> = ({
  subtasks,
  states,
  parentTaskId,
  onOpenCreateSubtask,
  onToggleSubtaskStatus,
  onEditSubtask,
  onDeleteSubtask,
}) => (
  <div>
    <div className="space-y-2 mb-3 max-h-[200px] overflow-y-auto">
      {subtasks.map((sub) => {
        const isDone =
          states.find((state) => state.id === sub.statusId)?.category === "DONE";

        return (
          <div
            key={sub.id}
            onClick={() => onEditSubtask(sub, parentTaskId)}
            className="flex items-center gap-3 p-2 bg-surface-container-low border border-outline-variant rounded-lg group/sub cursor-pointer hover:border-primary/40 hover:bg-surface-container transition-colors"
          >
            <input
              type="checkbox"
              checked={isDone}
              onChange={(e) =>
                void onToggleSubtaskStatus(sub, e.target.checked, parentTaskId)
              }
              onClick={(e) => e.stopPropagation()}
              className="w-4 h-4 text-primary bg-surface-container-lowest border-outline-variant rounded cursor-pointer"
            />
            <span
              className={`font-body-sm text-body-sm flex-1 ${
                isDone ? "line-through text-on-surface-variant" : "text-on-surface"
              }`}
            >
              <span className="font-mono text-xs text-outline mr-1.5">
                {sub.subtaskKey}
              </span>
              {sub.title}
            </span>
            {sub.assignee && (
              <div
                className="w-5 h-5 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-[9px] font-bold opacity-80"
                title={sub.assignee.fullName}
              >
                {sub.assignee.fullName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="opacity-0 group-hover/sub:opacity-100 transition-opacity flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditSubtask(sub, parentTaskId);
                }}
                className="text-on-surface-variant hover:text-primary material-symbols-outlined text-[16px] cursor-pointer"
                title="Sửa Subtask"
              >
                edit
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void onDeleteSubtask(sub, parentTaskId);
                }}
                className="text-on-surface-variant hover:text-error material-symbols-outlined text-[16px] cursor-pointer"
                title="Xóa Subtask"
              >
                delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
    <button
      type="button"
      onClick={() => onOpenCreateSubtask(parentTaskId)}
      className="w-full px-3 py-2 bg-surface-container-lowest border border-dashed border-outline-variant hover:border-primary/50 hover:bg-surface-container rounded-lg font-body-sm text-body-sm text-on-surface-variant transition-all text-left cursor-pointer"
    >
      + Tạo Subtask
    </button>
  </div>
);
