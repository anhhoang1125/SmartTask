import React from "react";
import type { Bug, Epic, Member, Task, UserStory, WorkItem, WorkflowState } from "../../../../types";

interface EditIssueSidebarProps {
  activeIssue: any;
  setActiveIssue: (val: any) => void;
  states: WorkflowState[];
  members: Member[];
  epics: Epic[];
  stories: UserStory[];
  tasks: WorkItem[];
  statusAccent: string;
  priorityColor: string;
  progressColor: string;
  progressOptions: number[];
  fieldClass: string;
  labelClass: string;
}

export const EditIssueSidebar: React.FC<EditIssueSidebarProps> = ({
  activeIssue,
  setActiveIssue,
  states,
  members,
  epics,
  stories,
  tasks,
  statusAccent,
  priorityColor,
  progressColor,
  progressOptions,
  fieldClass,
  labelClass,
}) => {
  const taskOptions = tasks.filter((task): task is Task => task.type === "task");
  const isTaskLike =
    activeIssue.type === "task" ||
    activeIssue.type === "bug" ||
    activeIssue.type === "subtask";
  const isStoryLike = activeIssue.type === "epic" || activeIssue.type === "story";

  return (
    <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 space-y-5 text-xs">
      {/* 1. Thuộc tính chính */}
      <div className="space-y-3">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Thuộc tính issue
        </h4>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Trạng thái</label>
            <select
              value={activeIssue.statusId || ""}
              onChange={(e) => setActiveIssue({ ...activeIssue, statusId: e.target.value })}
              className={fieldClass}
              style={{ borderColor: statusAccent, color: statusAccent }}
            >
              {states
                .slice()
                .sort((a, b) => a.position - b.position)
                .map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Độ ưu tiên</label>
            <select
              value={activeIssue.priority || "normal"}
              onChange={(e) => setActiveIssue({ ...activeIssue, priority: e.target.value })}
              className={fieldClass}
              style={{ borderColor: priorityColor, color: priorityColor }}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        {activeIssue.type === "bug" && (
          <div>
            <label className={labelClass}>Mức độ nghiêm trọng</label>
            <select
              value={activeIssue.severity || "major"}
              onChange={(e) =>
                setActiveIssue({ ...activeIssue, severity: e.target.value as Bug["severity"] })
              }
              className={fieldClass}
            >
              <option value="blocker">Blocker (Làm sập hệ thống)</option>
              <option value="critical">Critical (Lỗi nặng, mất dữ liệu)</option>
              <option value="major">Major (Lỗi lớn)</option>
              <option value="minor">Minor (Lỗi nhỏ, UI/UX)</option>
            </select>
          </div>
        )}

        <div>
          <label className={labelClass}>Người được giao</label>
          <select
            value={activeIssue.assigneeId || ""}
            onChange={(e) =>
              setActiveIssue({ ...activeIssue, assigneeId: e.target.value || null })
            }
            className={fieldClass}
          >
            <option value="">Chưa phân công</option>
            {members.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.user.fullName} ({member.role})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className={labelClass}>Tiến độ</label>
            <span className="text-xs font-semibold" style={{ color: progressColor }}>
              {activeIssue.progress ?? 0}%
            </span>
          </div>
          <select
            value={activeIssue.progress ?? 0}
            onChange={(e) =>
              setActiveIssue({ ...activeIssue, progress: Number(e.target.value) })
            }
            className={fieldClass}
            style={{ color: progressColor }}
          >
            {progressOptions.map((value) => (
              <option key={value} value={value}>
                {value}%
              </option>
            ))}
          </select>
          <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${activeIssue.progress ?? 0}%`, backgroundColor: progressColor }}
            />
          </div>
        </div>
      </div>

      <hr className="border-slate-200/60" />

      {/* 2. Liên kết Hierarchy */}
      <div className="space-y-3">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Liên kết dự án
        </h4>

        {activeIssue.type === "epic" && (
          <p className="text-[11px] text-slate-400 italic">
            Epic là cấp cao nhất, không có liên kết cha.
          </p>
        )}

        {activeIssue.type === "story" && (
          <div>
            <label className={labelClass}>Epic liên kết</label>
            <select
              value={activeIssue.epicId || ""}
              onChange={(e) =>
                setActiveIssue({ ...activeIssue, epicId: e.target.value || null })
              }
              className={fieldClass}
            >
              <option value="">Không liên kết Epic</option>
              {epics.map((epic) => (
                <option key={epic.id} value={epic.id}>
                  {epic.epicKey}: {epic.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {(activeIssue.type === "task" || activeIssue.type === "bug") && (
          <div>
            <label className={labelClass}>User Story liên kết</label>
            <select
              required={activeIssue.type === "task"}
              value={activeIssue.storyId || ""}
              onChange={(e) =>
                setActiveIssue({ ...activeIssue, storyId: e.target.value || null })
              }
              className={fieldClass}
            >
              <option value="">-- Chọn User Story --</option>
              {stories.map((story) => (
                <option key={story.id} value={story.id}>
                  {story.storyKey}: {story.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {activeIssue.type === "bug" && (
          <div>
            <label className={labelClass}>Task liên kết</label>
            <select
              value={activeIssue.linkedTaskId || ""}
              onChange={(e) =>
                setActiveIssue({ ...activeIssue, linkedTaskId: e.target.value || null })
              }
              className={fieldClass}
            >
              <option value="">Không liên kết Task</option>
              {taskOptions.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.taskKey}: {task.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {activeIssue.type === "subtask" && (
          <div>
            <label className={labelClass}>Task cha</label>
            <select
              required
              value={activeIssue.taskId || ""}
              onChange={(e) => setActiveIssue({ ...activeIssue, taskId: e.target.value })}
              className={fieldClass}
            >
              <option value="">-- Chọn Task cha --</option>
              {taskOptions.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.taskKey}: {task.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <hr className="border-slate-200/60" />

      {/* 3. Kế hoạch & Thời gian */}
      <div className="space-y-3">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Kế hoạch & Thời gian
        </h4>

        <div className="grid grid-cols-2 gap-3">
          {isTaskLike && (
            <>
              <div>
                <label className={labelClass}>Giờ ước tính</label>
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  value={activeIssue.estimatedHours || 0}
                  onChange={(e) =>
                    setActiveIssue({
                      ...activeIssue,
                      estimatedHours: Number(e.target.value),
                    })
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>Giờ thực tế</label>
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  value={activeIssue.loggedHours || 0}
                  onChange={(e) =>
                    setActiveIssue({
                      ...activeIssue,
                      loggedHours: Number(e.target.value),
                    })
                  }
                  className={fieldClass}
                />
              </div>
            </>
          )}

          {isStoryLike && (
            <div className="col-span-2">
              <label className={labelClass}>Story Points</label>
              <input
                type="number"
                min={0}
                value={activeIssue.storyPoints || 0}
                onChange={(e) =>
                  setActiveIssue({
                    ...activeIssue,
                    storyPoints: Number(e.target.value),
                  })
                }
                className={fieldClass}
              />
            </div>
          )}

          <div>
            <label className={labelClass}>Ngày bắt đầu</label>
            <input
              type="date"
              value={activeIssue.startDate ? activeIssue.startDate.split("T")[0] : ""}
              onChange={(e) =>
                setActiveIssue({ ...activeIssue, startDate: e.target.value || null })
              }
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass}>Hạn hoàn thành</label>
            <input
              type="date"
              value={activeIssue.dueDate ? activeIssue.dueDate.split("T")[0] : ""}
              onChange={(e) =>
                setActiveIssue({ ...activeIssue, dueDate: e.target.value || null })
              }
              className={fieldClass}
            />
          </div>

          <div className="col-span-2">
            <label className={labelClass}>Ngày thực tế (Ngày Done)</label>
            <input
              type="date"
              value={activeIssue.closedAt ? activeIssue.closedAt.split("T")[0] : ""}
              onChange={(e) =>
                setActiveIssue({ ...activeIssue, closedAt: e.target.value || null })
              }
              className={fieldClass}
            />
          </div>
        </div>
      </div>

      <hr className="border-slate-200/60" />

      {/* 4. Nhãn / Tags */}
      <div className="space-y-2">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Nhãn (Labels)
        </h4>
        <input
          type="text"
          value={
            Array.isArray(activeIssue.labels)
              ? activeIssue.labels.join(", ")
              : activeIssue.labels || ""
          }
          onChange={(e) => setActiveIssue({ ...activeIssue, labels: e.target.value })}
          placeholder="frontend, api, urgent"
          className={fieldClass}
        />
      </div>
    </div>
  );
};
