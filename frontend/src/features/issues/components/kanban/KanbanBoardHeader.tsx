import React from "react";
import type { Member } from "../../../../types";

interface KanbanBoardHeaderProps {
  members: Member[];
  issueFilterType: "all" | "task" | "bug";
  selectedAssigneeId: string;
  isAssigneeDropdownOpen: boolean;
  setIssueFilterType: (val: "all" | "task" | "bug") => void;
  onToggleAssigneeDropdown: () => void;
  onCloseAssigneeDropdown: () => void;
  onSelectAssignee: (assigneeId: string) => void;
}

export const KanbanBoardHeader: React.FC<KanbanBoardHeaderProps> = ({
  members,
  issueFilterType,
  selectedAssigneeId,
  isAssigneeDropdownOpen,
  setIssueFilterType,
  onToggleAssigneeDropdown,
  onCloseAssigneeDropdown,
  onSelectAssignee,
}) => {
  const selectedMember = members.find((member) => member.userId === selectedAssigneeId);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 bg-surface-container-lowest p-4 border-b border-outline-variant/60 shadow-sm">
      <div className="flex items-center gap-3">
        <div>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-surface-container-high text-on-surface-variant uppercase tracking-wider">
            Công việc đang hoạt động
          </span>
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mt-1">
            Bảng công việc
          </h2>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex bg-surface-container-low border border-outline-variant rounded-lg p-1">
          {(["all", "task", "bug"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setIssueFilterType(type)}
              className={`px-3 py-1 rounded-md font-label-md text-label-md transition-all cursor-pointer uppercase text-xs font-bold ${
                issueFilterType === type
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {type === "all" ? "Tất cả" : type}
            </button>
          ))}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={onToggleAssigneeDropdown}
            className="flex items-center gap-2 bg-surface-container-low border border-outline-variant hover:bg-surface-container-high transition-all rounded-lg px-3 py-1.5 text-xs font-bold text-on-surface cursor-pointer shadow-sm select-none"
          >
            {selectedAssigneeId === "all" ? (
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                group
              </span>
            ) : selectedAssigneeId === "unassigned" ? (
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                person_off
              </span>
            ) : (
              <div className="w-4 h-4 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-[9px]">
                {selectedMember?.user.fullName.charAt(0).toUpperCase() || "U"}
              </div>
            )}

            <span>
              {selectedAssigneeId === "all"
                ? "Tất cả thành viên"
                : selectedAssigneeId === "unassigned"
                ? "Chưa phân công"
                : selectedMember?.user.fullName}
            </span>

            <span
              className="material-symbols-outlined text-[16px] text-on-surface-variant transition-transform duration-200"
              style={{ transform: isAssigneeDropdownOpen ? "rotate(180deg)" : "rotate(0deg)" }}
            >
              expand_more
            </span>
          </button>

          {isAssigneeDropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={onCloseAssigneeDropdown} />
              <div className="absolute right-0 mt-1.5 w-64 bg-surface-container-lowest border border-outline-variant/60 rounded-xl shadow-lg py-1.5 z-50 select-none animate-in fade-in slide-in-from-top-1 duration-150">
                <div className="px-3 py-1 text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Lọc theo người được giao
                </div>
                <div className="h-px bg-outline-variant/50 my-1.5" />

                <button
                  type="button"
                  onClick={() => onSelectAssignee("all")}
                  className="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-surface-container-low transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                      group
                    </span>
                    <span>Tất cả thành viên</span>
                  </div>
                  {selectedAssigneeId === "all" && (
                    <span className="material-symbols-outlined text-[16px] text-primary font-bold">
                      check
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectAssignee("unassigned")}
                  className="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-surface-container-low transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                      person_off
                    </span>
                    <span>Chưa phân công</span>
                  </div>
                  {selectedAssigneeId === "unassigned" && (
                    <span className="material-symbols-outlined text-[16px] text-primary font-bold">
                      check
                    </span>
                  )}
                </button>

                <div className="h-px bg-outline-variant/30 my-1.5" />

                <div className="max-h-60 overflow-y-auto">
                  {members.map((member) => {
                    const isSelected = selectedAssigneeId === member.userId;
                    return (
                      <button
                        key={member.userId}
                        type="button"
                        onClick={() => onSelectAssignee(member.userId)}
                        className="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-surface-container-low transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-[10px]">
                            {member.user.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-on-surface font-semibold">
                              {member.user.fullName}
                            </span>
                            <span className="text-[9px] text-on-surface-variant font-medium">
                              {member.user.email}
                            </span>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="material-symbols-outlined text-[16px] text-primary font-bold">
                            check
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
