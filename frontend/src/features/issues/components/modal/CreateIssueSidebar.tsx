import React from "react";
import type { Bug, Epic, Member, Task, UserStory, WorkItem, WorkflowState } from "../../../../types";
import { IssueModalSection } from "./IssueModalSection";

interface CreateIssueSidebarProps {
  createIssueType: "epic" | "story" | "task" | "subtask" | "bug";
  createIssueStatusId: string;
  setCreateIssueStatusId: (val: string) => void;
  createIssuePriority: string;
  setCreateIssuePriority: (val: string) => void;
  createIssueAssigneeId: string;
  setCreateIssueAssigneeId: (val: string) => void;
  createIssueProgress: number;
  setCreateIssueProgress: (val: number) => void;
  createIssueEpicId: string;
  setCreateIssueEpicId: (val: string) => void;
  createIssueStoryId: string;
  setCreateIssueStoryId: (val: string) => void;
  createIssueTaskId: string;
  setCreateIssueTaskId: (val: string) => void;
  createIssueLockedParent: "epic" | "story" | "task" | null;
  createIssueSeverity: Bug["severity"];
  setCreateIssueSeverity: (val: Bug["severity"]) => void;
  createIssueLinkedTaskId: string;
  setCreateIssueLinkedTaskId: (val: string) => void;
  createIssueEstHours: number;
  setCreateIssueEstHours: (val: number) => void;
  createIssueActualHours: number;
  setCreateIssueActualHours: (val: number) => void;
  createIssueStoryPoints: number;
  setCreateIssueStoryPoints: (val: number) => void;
  createIssueStartDate: string;
  setCreateIssueStartDate: (val: string) => void;
  createIssueDueDate: string;
  setCreateIssueDueDate: (val: string) => void;
  createIssueActualDate: string;
  setCreateIssueActualDate: (val: string) => void;
  createIssueLabels: string;
  setCreateIssueLabels: (val: string) => void;
  members: Member[];
  epics: Epic[];
  stories: UserStory[];
  tasks: WorkItem[];
  states: WorkflowState[];
  statusAccent: string;
  priorityColor: string;
  progressColor: string;
  progressOptions: number[];
  fieldClass: string;
  labelClass: string;
}

export const CreateIssueSidebar: React.FC<CreateIssueSidebarProps> = ({
  createIssueType,
  createIssueStatusId,
  setCreateIssueStatusId,
  createIssuePriority,
  setCreateIssuePriority,
  createIssueAssigneeId,
  setCreateIssueAssigneeId,
  createIssueProgress,
  setCreateIssueProgress,
  createIssueEpicId,
  setCreateIssueEpicId,
  createIssueStoryId,
  setCreateIssueStoryId,
  createIssueTaskId,
  setCreateIssueTaskId,
  createIssueLockedParent,
  createIssueSeverity,
  setCreateIssueSeverity,
  createIssueLinkedTaskId,
  setCreateIssueLinkedTaskId,
  createIssueEstHours,
  setCreateIssueEstHours,
  createIssueActualHours,
  setCreateIssueActualHours,
  createIssueStoryPoints,
  setCreateIssueStoryPoints,
  createIssueStartDate,
  setCreateIssueStartDate,
  createIssueDueDate,
  setCreateIssueDueDate,
  createIssueActualDate,
  setCreateIssueActualDate,
  createIssueLabels,
  setCreateIssueLabels,
  members,
  epics,
  stories,
  tasks,
  states,
  statusAccent,
  priorityColor,
  progressColor,
  progressOptions,
  fieldClass,
  labelClass,
}) => {
  const taskOptions = tasks.filter((task): task is Task => task.type === "task");
  const isTaskLike =
    createIssueType === "task" ||
    createIssueType === "bug" ||
    createIssueType === "subtask";
  const isStoryLike = createIssueType === "epic" || createIssueType === "story";

  const showEpicLink = createIssueType === "story" && createIssueLockedParent !== "epic";
  const showStoryLink =
    (createIssueType === "task" || createIssueType === "bug") &&
    createIssueLockedParent !== "story";
  const showBugTaskLink = createIssueType === "bug";
  const showSubtaskParent =
    createIssueType === "subtask" && createIssueLockedParent !== "task";
  const showLinkSection = showEpicLink || showStoryLink || showBugTaskLink || showSubtaskParent;

  return (
    <div className="flex flex-col gap-5">
      <IssueModalSection title="Thuộc tính">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Trạng thái</label>
            <select
              value={createIssueStatusId}
              onChange={(e) => setCreateIssueStatusId(e.target.value)}
              className={fieldClass}
              style={{ borderColor: statusAccent, color: statusAccent }}
            >
              <option value="">Trạng thái mặc định</option>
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
              value={createIssuePriority}
              onChange={(e) => setCreateIssuePriority(e.target.value)}
              className={fieldClass}
              style={{ borderColor: priorityColor, color: priorityColor }}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          {createIssueType === "bug" && (
            <div className="sm:col-span-2">
              <label className={labelClass}>Mức độ nghiêm trọng</label>
              <select
                value={createIssueSeverity}
                onChange={(e) => setCreateIssueSeverity(e.target.value as Bug["severity"])}
                className={fieldClass}
              >
                <option value="blocker">Blocker (Làm sập hệ thống)</option>
                <option value="critical">Critical (Lỗi nặng, mất dữ liệu)</option>
                <option value="major">Major (Lỗi lớn)</option>
                <option value="minor">Minor (Lỗi nhỏ, UI/UX)</option>
              </select>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className={labelClass}>Người được giao</label>
            <select
              value={createIssueAssigneeId}
              onChange={(e) => setCreateIssueAssigneeId(e.target.value)}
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

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass}>Tiến độ</label>
              <span className="text-xs font-semibold" style={{ color: progressColor }}>
                {createIssueProgress}%
              </span>
            </div>
            <select
              value={createIssueProgress}
              onChange={(e) => setCreateIssueProgress(Number(e.target.value))}
              className={fieldClass}
              style={{ color: progressColor }}
            >
              {progressOptions.map((value) => (
                <option key={value} value={value}>
                  {value}%
                </option>
              ))}
            </select>
            <div className="mt-2 h-2 rounded-full bg-white border border-outline-variant overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${createIssueProgress}%`, backgroundColor: progressColor }}
              />
            </div>
          </div>
        </div>
      </IssueModalSection>

      {showLinkSection && (
        <IssueModalSection title="Liên kết">
          <div className="grid grid-cols-1 gap-4">
            {showEpicLink && (
              <div>
                <label className={labelClass}>Epic liên kết</label>
                <select
                  value={createIssueEpicId}
                  onChange={(e) => setCreateIssueEpicId(e.target.value)}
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

            {showStoryLink && (
              <div>
                <label className={labelClass}>User Story liên kết</label>
                <select
                  required={createIssueType === "task"}
                  value={createIssueStoryId}
                  onChange={(e) => setCreateIssueStoryId(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">-- Chọn User Story --</option>
                  {stories.map((story) => (
                    <option key={story.id} value={story.id}>
                      {story.storyKey}: {story.title}
                    </option>
                  ))}
                </select>
                {stories.length === 0 && (
                  <p className="mt-1 text-error text-xs">
                    Cần có ít nhất một User Story trước khi tạo Task hoặc Bug.
                  </p>
                )}
              </div>
            )}

            {showBugTaskLink && (
              <div>
                <label className={labelClass}>Task liên kết</label>
                <select
                  value={createIssueLinkedTaskId}
                  onChange={(e) => setCreateIssueLinkedTaskId(e.target.value)}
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

            {showSubtaskParent && (
              <div>
                <label className={labelClass}>Task cha</label>
                <select
                  required
                  value={createIssueTaskId}
                  onChange={(e) => setCreateIssueTaskId(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">-- Chọn Task cha --</option>
                  {taskOptions.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.taskKey}: {task.title}
                    </option>
                  ))}
                </select>
                {taskOptions.length === 0 && (
                  <p className="mt-1 text-error text-xs">
                    Cần có ít nhất một Task cha trước khi tạo Subtask.
                  </p>
                )}
              </div>
            )}
          </div>
        </IssueModalSection>
      )}

      <IssueModalSection title="Thông số và kế hoạch">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {isTaskLike && (
            <>
              <div>
                <label className={labelClass}>Số giờ ước tính</label>
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  value={createIssueEstHours}
                  onChange={(e) => setCreateIssueEstHours(Number(e.target.value))}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>Số giờ thực tế</label>
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  value={createIssueActualHours}
                  onChange={(e) => setCreateIssueActualHours(Number(e.target.value))}
                  className={fieldClass}
                />
              </div>
            </>
          )}

          {isStoryLike && (
            <div>
              <label className={labelClass}>Story Points</label>
              <input
                type="number"
                min={0}
                value={createIssueStoryPoints}
                onChange={(e) => setCreateIssueStoryPoints(Number(e.target.value))}
                className={fieldClass}
              />
            </div>
          )}

          <div>
            <label className={labelClass}>Ngày bắt đầu</label>
            <input
              type="date"
              value={createIssueStartDate}
              onChange={(e) => setCreateIssueStartDate(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass}>Hạn hoàn thành</label>
            <input
              type="date"
              value={createIssueDueDate}
              onChange={(e) => setCreateIssueDueDate(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Ngày thực tế (Ngày Done)</label>
            <input
              type="date"
              value={createIssueActualDate}
              onChange={(e) => setCreateIssueActualDate(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>
      </IssueModalSection>

      <IssueModalSection title="Nhãn">
        <div>
          <label className={labelClass}>Danh sách nhãn</label>
          <input
            type="text"
            value={createIssueLabels}
            onChange={(e) => setCreateIssueLabels(e.target.value)}
            placeholder="frontend, api, urgent"
            className={fieldClass}
          />
        </div>
      </IssueModalSection>
    </div>
  );
};
