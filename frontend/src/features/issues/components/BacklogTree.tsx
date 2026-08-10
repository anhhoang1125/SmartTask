import React, { useState } from "react";
import type { Project, Epic, UserStory, WorkItem, WorkflowState } from "../../../types";
import { BacklogTableHeader, backlogGridClass, IssueCell, RowActions } from "./backlog";

interface BacklogTreeProps {
  selectedProject: Project;
  epics: Epic[];
  stories: UserStory[];
  tasks: WorkItem[];
  states: WorkflowState[];
  loadingIssues: boolean;
  handleContextualCreate: (
    type: "story" | "task" | "bug" | "epic",
    parentId: string,
    allowedTypes?: ("epic" | "story" | "task" | "subtask" | "bug")[]
  ) => void;
  setActiveIssue: (val: any) => void;
  setShowDetailModal: (val: boolean) => void;
}

const typeBadge: Record<string, string> = {
  epic: "bg-purple-50 text-purple-700 border-purple-200",
  story: "bg-teal-50 text-teal-700 border-teal-200",
  task: "bg-blue-50 text-blue-700 border-blue-200",
  bug: "bg-red-50 text-red-700 border-red-200",
};

const priorityBadge: Record<string, string> = {
  critical: "bg-red-50 text-red-700 border-red-200",
  high: "bg-red-50 text-red-700 border-red-200",
  normal: "bg-blue-50 text-blue-700 border-blue-200",
  low: "bg-green-50 text-green-700 border-green-200",
};

const priorityLabel: Record<string, string> = {
  critical: "Critical",
  high: "High",
  normal: "Medium",
  low: "Low",
};

const severityLabel: Record<string, string> = {
  blocker: "Blocker",
  critical: "Critical",
  major: "Major",
  minor: "Minor",
};

const typeAccent: Record<string, string> = {
  epic: "bg-purple-500",
  story: "bg-teal-500",
  task: "bg-blue-500",
  bug: "bg-red-500",
};

export const BacklogTree: React.FC<BacklogTreeProps> = ({
  epics,
  stories,
  tasks,
  states,
  loadingIssues,
  handleContextualCreate,
  setActiveIssue,
  setShowDetailModal,
}) => {
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isExpanded = (id: string) => expandedNodes[id] !== false;

  const openEdit = (item: any, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIssue(item);
    setShowDetailModal(true);
  };

  if (loadingIssues) {
    return (
      <div className="flex justify-center items-center h-full w-full">
        <span className="w-10 h-10 border-4 border-outline-variant border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const storiesByEpic = stories.reduce((acc, story) => {
    const key = story.epicId || "unparented";
    (acc[key] ||= []).push(story);
    return acc;
  }, {} as Record<string, UserStory[]>);

  const tasksByStory = tasks.reduce((acc, task) => {
    const key = task.storyId || "unparented";
    (acc[key] ||= []).push(task);
    return acc;
  }, {} as Record<string, WorkItem[]>);

  const renderTask = (task: WorkItem) => {
    const state = states.find((s) => s.id === task.statusId);
    const taskItem = { ...task, type: task.type };

    return (
      <div
        key={task.id}
        className={`${backlogGridClass} px-4 py-2 border-b border-outline-variant/20 hover:bg-surface-container/40 transition-colors cursor-pointer group`}
        onClick={() => openEdit(taskItem)}
      >
        <IssueCell
          indentClass="pl-12"
          accentClass={typeAccent[task.type] ?? "bg-slate-400"}
          badgeClass={typeBadge[task.type] ?? typeBadge.task}
          badgeLabel={task.type}
          issueKey={task.taskKey}
          title={task.title}
          assigneeName={task.assignee?.fullName}
        />

        <span
          className={`justify-self-start text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
            task.type === "bug"
              ? priorityBadge[task.severity] ?? priorityBadge.high
              : priorityBadge[task.priority] ?? priorityBadge.normal
          }`}
        >
          {task.type === "bug"
            ? severityLabel[task.severity] ?? "Major"
            : priorityLabel[task.priority] ?? "Medium"}
        </span>

        {state ? (
          <span
            className="justify-self-start text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 min-w-0"
            style={{ background: `${state.color ?? "#737686"}22`, color: state.color ?? "#737686" }}
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: state.color ?? "#737686" }} />
            <span className="truncate">{state.name}</span>
          </span>
        ) : (
          <span />
        )}

        <RowActions item={taskItem} onEdit={openEdit} />
      </div>
    );
  };

  const renderStory = (story: UserStory) => {
    const storyTasks = tasksByStory[story.id] || [];
    const state = states.find((s) => s.id === story.statusId);
    const expanded = isExpanded(story.id);
    const doneTasks = storyTasks.filter((task) => task.type === "task" && states.find((s) => s.id === task.statusId)?.category === "DONE").length;
    const doneBugs = storyTasks.filter((task) => task.type === "bug" && states.find((s) => s.id === task.statusId)?.category === "DONE").length;
    const storyItem = { ...story, type: "story" };

    return (
      <div key={story.id}>
        <div
          onClick={(e) => toggleExpand(story.id, e)}
          className={`${backlogGridClass} px-4 py-2.5 border-b border-outline-variant/30 bg-surface-container-lowest/70 hover:bg-surface-container/60 transition-colors cursor-pointer group`}
        >
          <IssueCell
            indentClass="pl-4"
            badgeClass={typeBadge.story}
            badgeLabel="US"
            issueKey={story.storyKey}
            title={story.title}
            assigneeName={story.assignee?.fullName}
            metaLabel={`${doneTasks}T ${doneBugs}B`}
            leadingIcon={
              <span className={`material-symbols-outlined text-[16px] text-on-surface-variant transition-transform shrink-0 ${expanded ? "rotate-90" : ""}`}>
                chevron_right
              </span>
            }
            titleClassName="text-[13px] text-on-surface font-semibold truncate min-w-0"
          />

          <span className={`justify-self-start text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${priorityBadge[story.priority] ?? priorityBadge.normal}`}>
            {priorityLabel[story.priority] ?? "Medium"}
          </span>

          {state ? (
            <span
              className="justify-self-start text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 min-w-0"
              style={{ background: `${state.color ?? "#737686"}22`, color: state.color ?? "#737686" }}
            >
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: state.color ?? "#737686" }} />
              <span className="truncate">{state.name}</span>
            </span>
          ) : (
            <span />
          )}

          <RowActions
            item={storyItem}
            onEdit={openEdit}
            onAdd={
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleContextualCreate("task", story.id, ["task", "bug"]);
                }}
                className="mr-1 px-1.5 py-0.5 bg-surface-container text-on-surface-variant hover:bg-surface-container-high rounded text-[10px] font-bold border border-outline-variant/40 flex items-center gap-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[12px]">add</span>Issue
              </button>
            }
          />
        </div>

        {expanded && storyTasks.length > 0 && <div>{storyTasks.map(renderTask)}</div>}
      </div>
    );
  };

  const renderEpic = (epic: Epic) => {
    const epicStories = storiesByEpic[epic.id] || [];
    const state = states.find((s) => s.id === epic.statusId);
    const expanded = isExpanded(epic.id);
    const epicItem = { ...epic, type: "epic" };

    return (
      <div key={epic.id}>
        <div
          onClick={(e) => toggleExpand(epic.id, e)}
          className={`${backlogGridClass} px-4 py-3 bg-purple-50/70 border-b border-purple-100 hover:bg-purple-100/70 transition-colors cursor-pointer group`}
        >
          <IssueCell
            badgeClass={typeBadge.epic}
            badgeLabel="EPIC"
            issueKey={epic.epicKey}
            title={epic.title}
            assigneeName={epic.assignee?.fullName}
            metaLabel={`${epicStories.length} US`}
            leadingIcon={
              <span className={`material-symbols-outlined text-[17px] text-on-surface-variant transition-transform shrink-0 ${expanded ? "rotate-90" : ""}`}>
                chevron_right
              </span>
            }
            titleClassName="text-[14px] text-on-surface font-bold truncate min-w-0"
          />

          <span className={`justify-self-start text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${priorityBadge[epic.priority] ?? priorityBadge.normal}`}>
            {priorityLabel[epic.priority] ?? "Medium"}
          </span>

          {state ? (
            <span
              className="justify-self-start text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 min-w-0"
              style={{ background: `${state.color ?? "#737686"}22`, color: state.color ?? "#737686" }}
            >
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: state.color ?? "#737686" }} />
              <span className="truncate">{state.name}</span>
            </span>
          ) : (
            <span />
          )}

          <RowActions
            item={epicItem}
            onEdit={openEdit}
            onAdd={
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleContextualCreate("story", epic.id);
                }}
                className="mr-1 px-1.5 py-0.5 bg-teal-50 text-teal-700 hover:bg-teal-100 rounded text-[10px] font-bold border border-teal-200 flex items-center gap-0.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[12px]">add</span>Story
              </button>
            }
          />
        </div>

        {expanded && epicStories.length > 0 && <div>{epicStories.map(renderStory)}</div>}
      </div>
    );
  };

  const hasData = epics.length > 0 || stories.length > 0 || tasks.length > 0;

  return (
    <div className="flex flex-col h-full min-w-0 overflow-hidden">
      <BacklogTableHeader
        epicCount={epics.length}
        storyCount={stories.length}
        taskCount={tasks.length}
        onCreateEpic={() => handleContextualCreate("epic", "")}
      />

      <div className="flex-1 overflow-y-auto overflow-x-hidden min-w-0">
        {!hasData ? (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <span className="material-symbols-outlined text-[52px] text-on-surface-variant/40">account_tree</span>
            <div>
              <h3 className="text-[16px] font-bold text-on-surface mb-1">Backlog trong</h3>
              <p className="text-[13px] text-on-surface-variant max-w-xs">
                Bat dau bang cach tao Epic hoac User Story de len ke hoach du an.
              </p>
            </div>
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => handleContextualCreate("epic", "")}
                className="px-4 py-2 bg-purple-100 text-purple-700 hover:bg-purple-200 rounded-lg font-bold flex items-center gap-2 cursor-pointer text-[13px]"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>Tạo Epic
              </button>
              <button
                onClick={() => handleContextualCreate("story", "")}
                className="px-4 py-2 bg-teal-100 text-teal-700 hover:bg-teal-200 rounded-lg font-bold flex items-center gap-2 cursor-pointer text-[13px]"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>Tạo Story
              </button>
            </div>
          </div>
        ) : (
          <div className="min-w-0">
            {epics.map(renderEpic)}

            {storiesByEpic.unparented?.length > 0 && (
              <div>
                <div className="px-4 py-1.5 bg-surface-container/50 border-b border-outline-variant/30">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                    Story không có Epic
                  </span>
                </div>
                {storiesByEpic.unparented.map(renderStory)}
              </div>
            )}

            {tasksByStory.unparented?.length > 0 && (
              <div>
                <div className="px-4 py-1.5 bg-surface-container/50 border-b border-outline-variant/30">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                    Task và Bug không có Story
                  </span>
                </div>
                {tasksByStory.unparented.map(renderTask)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
