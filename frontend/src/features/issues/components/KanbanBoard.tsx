import React from "react";
import type { Project, WorkflowState, UserStory, WorkItem, Member } from "../../../types";
import {
  KanbanBoardHeader,
  KanbanIssueCard,
  KanbanSwimlane,
  type KanbanBoardItem,
  type KanbanSwimlaneData,
} from "./kanban";

interface KanbanBoardProps {
  selectedProject: Project;
  stories: UserStory[];
  tasks: WorkItem[];
  states: WorkflowState[];
  members: Member[];
  loadingIssues: boolean;
  issueFilterType: "all" | "task" | "bug";
  setIssueFilterType: (val: "all" | "task" | "bug") => void;
  handleDragStart: (
    e: React.DragEvent,
    id: string,
    type: "epic" | "story" | "task" | "subtask" | "bug"
  ) => void;
  handleDrop: (e: React.DragEvent, statusId: string) => void;
  setActiveIssue: (val: any) => void;
  setShowDetailModal: (val: boolean) => void;
  handleContextualCreate: (
    type: "story" | "task" | "bug" | "epic",
    storyId: string,
    allowedTypes?: ("epic" | "story" | "task" | "subtask" | "bug")[]
  ) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  selectedProject,
  stories,
  tasks,
  states,
  members,
  loadingIssues,
  issueFilterType,
  setIssueFilterType,
  handleDragStart,
  handleDrop,
  setActiveIssue,
  setShowDetailModal,
  handleContextualCreate,
}) => {
  const [collapsedLanes, setCollapsedLanes] = React.useState<Set<string>>(new Set());
  const [selectedAssigneeId, setSelectedAssigneeId] = React.useState("all");
  const [isAssigneeDropdownOpen, setIsAssigneeDropdownOpen] = React.useState(false);

  const toggleLane = (laneId: string) => {
    setCollapsedLanes((prev) => {
      const next = new Set(prev);
      if (next.has(laneId)) {
        next.delete(laneId);
      } else {
        next.add(laneId);
      }
      return next;
    });
  };

  const allBoardItems = React.useMemo<KanbanBoardItem[]>(
    () =>
      tasks
        .filter((task) => issueFilterType === "all" || task.type === issueFilterType)
        .map((task) => ({
          id: task.id,
          key: task.taskKey,
          type: task.type,
          title: task.title,
          description: task.description,
          statusId: task.statusId,
          priority: task.priority,
          progress: task.progress,
          assignee: task.assignee,
          assigneeId: task.assigneeId,
          storyId: task.storyId,
          linkedTaskId: task.type === "bug" ? task.linkedTaskId : undefined,
          severity: task.type === "bug" ? task.severity : undefined,
          estimatedHours: task.estimatedHours,
          loggedHours: task.loggedHours,
          labels: task.labels,
          dueDate: task.dueDate,
          createdAt: task.createdAt,
          subtasks: task.subtasks,
        })),
    [tasks, issueFilterType]
  );

  const displayBoardItems = React.useMemo(() => {
    if (selectedAssigneeId === "all") return allBoardItems;
    if (selectedAssigneeId === "unassigned") {
      return allBoardItems.filter((item) => !item.assigneeId);
    }
    return allBoardItems.filter((item) => item.assigneeId === selectedAssigneeId);
  }, [allBoardItems, selectedAssigneeId]);

  const swimlanes = React.useMemo<KanbanSwimlaneData[]>(() => {
    const nextSwimlanes: KanbanSwimlaneData[] = [];
    const groupedByStory: Record<string, KanbanBoardItem[]> = {};
    const unparentedItems: KanbanBoardItem[] = [];

    displayBoardItems.forEach((item) => {
      if (item.storyId) {
        if (!groupedByStory[item.storyId]) groupedByStory[item.storyId] = [];
        groupedByStory[item.storyId].push(item);
        return;
      }
      unparentedItems.push(item);
    });

    stories.forEach((story) => {
      const items = groupedByStory[story.id] || [];
      if (items.length > 0 || issueFilterType === "all") {
        nextSwimlanes.push({
          type: "story",
          story,
          items,
        });
      }
    });

    if (unparentedItems.length > 0) {
      nextSwimlanes.push({
        type: "unparented",
        story: null,
        items: unparentedItems,
      });
    }

    return nextSwimlanes;
  }, [displayBoardItems, stories, issueFilterType]);

  const openIssue = (item: KanbanBoardItem) => {
    setActiveIssue(item);
    setShowDetailModal(true);
  };

  return (
    <div className="flex flex-col gap-0 h-full">
      <KanbanBoardHeader
        members={members}
        issueFilterType={issueFilterType}
        selectedAssigneeId={selectedAssigneeId}
        isAssigneeDropdownOpen={isAssigneeDropdownOpen}
        setIssueFilterType={setIssueFilterType}
        onToggleAssigneeDropdown={() => setIsAssigneeDropdownOpen((prev) => !prev)}
        onCloseAssigneeDropdown={() => setIsAssigneeDropdownOpen(false)}
        onSelectAssignee={(assigneeId) => {
          setSelectedAssigneeId(assigneeId);
          setIsAssigneeDropdownOpen(false);
        }}
      />

      {loadingIssues ? (
        <div className="flex justify-center items-center py-20 w-full h-[300px]">
          <span className="w-10 h-10 border-4 border-outline-variant border-t-primary rounded-full animate-spin" />
        </div>
      ) : states.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-[48px] text-on-surface-variant">
            schema
          </span>
          <h3 className="font-headline-sm text-headline-sm text-on-surface">
            Chưa có workflow state
          </h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm">
            Hãy chuyển qua tab cấu hình workflow để thiết lập quy trình trước khi xem kanban
            board.
          </p>
        </div>
      ) : (
        <div className="flex-1 w-full overflow-x-auto bg-surface-container-lowest/30">
          <div className="flex flex-col min-w-max h-full overflow-hidden">
            <div className="flex flex-col flex-1 overflow-y-auto pb-10">
              {swimlanes.map((lane) => {
                const laneId = lane.type === "story" ? lane.story?.id || "story" : "unparented";
                return (
                  <KanbanSwimlane
                    key={laneId}
                    lane={lane}
                    states={states}
                    selectedProject={selectedProject}
                    isCollapsed={collapsedLanes.has(laneId)}
                    onToggleLane={() => toggleLane(laneId)}
                    onDrop={handleDrop}
                    onCreateTask={() =>
                      lane.story && handleContextualCreate("task", lane.story.id, ["task"])
                    }
                    onCreateBug={() =>
                      lane.story && handleContextualCreate("bug", lane.story.id, ["bug"])
                    }
                    renderIssueCard={(item) => (
                      <KanbanIssueCard
                        item={item}
                        members={members}
                        states={states}
                        onDragStart={(e, id, type) => handleDragStart(e, id, type)}
                        onOpen={openIssue}
                      />
                    )}
                  />
                );
              })}

              {swimlanes.length === 0 && (
                <div className="p-12 text-center text-on-surface-variant font-body-sm text-body-sm">
                  Chưa có User Story nào trong dự án. Hãy tạo mới một User Story để bắt đầu lập
                  kế hoạch.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
