import { useEffect, useMemo, useState } from "react";
import type { Bug, Epic, Project, Task, UserStory, WorkItem, WorkflowState } from "../../../types";
import { API_URL } from "../../../lib/api";
import type { CreateIssueType, IssueType } from "../types";
import { validateParentDoneTransition } from "../utils/issueRules";

interface UseProjectIssuesParams {
  selectedProject: Project | null;
  states: WorkflowState[];
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  showToast: (
    message: string,
    options?: { title?: string; variant?: "error" | "success" | "info" }
  ) => void;
}

const ALL_ALLOWED_ISSUE_TYPES: CreateIssueType[] = [
  "epic",
  "story",
  "task",
  "bug",
  "subtask",
];

export const useProjectIssues = ({
  selectedProject,
  states,
  authorizedFetch,
  showToast,
}: UseProjectIssuesParams) => {
  const [epics, setEpics] = useState<Epic[]>([]);
  const [stories, setStories] = useState<UserStory[]>([]);
  const [tasks, setTasks] = useState<WorkItem[]>([]);
  const [loadingIssues, setLoadingIssues] = useState(false);
  const [issueFilterType, setIssueFilterType] = useState<"all" | "task" | "bug">("all");
  const [showCreateIssueModal, setShowCreateIssueModal] = useState(false);
  const [createIssueType, setCreateIssueType] = useState<CreateIssueType>("task");
  const [createIssueAllowedTypes, setCreateIssueAllowedTypes] = useState<CreateIssueType[]>(
    ALL_ALLOWED_ISSUE_TYPES
  );
  const [createIssueTitle, setCreateIssueTitle] = useState("");
  const [createIssueDesc, setCreateIssueDesc] = useState("");
  const [createIssuePriority, setCreateIssuePriority] = useState("normal");
  const [createIssueStatusId, setCreateIssueStatusId] = useState("");
  const [createIssueProgress, setCreateIssueProgress] = useState(0);
  const [createIssueAssigneeId, setCreateIssueAssigneeId] = useState("");
  const [createIssueEpicId, setCreateIssueEpicId] = useState("");
  const [createIssueStoryId, setCreateIssueStoryId] = useState("");
  const [createIssueTaskId, setCreateIssueTaskId] = useState("");
  const [createIssueLockedParent, setCreateIssueLockedParent] = useState<
    "epic" | "story" | "task" | null
  >(null);
  const [createIssueSeverity, setCreateIssueSeverity] =
    useState<Bug["severity"]>("major");
  const [createIssueLinkedTaskId, setCreateIssueLinkedTaskId] = useState("");
  const [createIssueEstHours, setCreateIssueEstHours] = useState(0);
  const [createIssueActualHours, setCreateIssueActualHours] = useState(0);
  const [createIssueStoryPoints, setCreateIssueStoryPoints] = useState(0);
  const [createIssueStartDate, setCreateIssueStartDate] = useState("");
  const [createIssueDueDate, setCreateIssueDueDate] = useState("");
  const [createIssueActualDate, setCreateIssueActualDate] = useState("");
  const [createIssueLabels, setCreateIssueLabels] = useState("");
  const [creatingIssue, setCreatingIssue] = useState(false);
  const [createIssueError, setCreateIssueError] = useState<string | null>(null);
  const [activeIssue, setActiveIssue] = useState<any | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [updatingIssue, setUpdatingIssue] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const initialCreateIssueStatusId = useMemo(
    () => states.find((state) => state.isInitial)?.id || states[0]?.id || "",
    [states]
  );

  const issueRuleContext = useMemo(
    () => ({ stories, tasks, states }),
    [stories, tasks, states]
  );

  const fetchIssues = async (projectId: string) => {
    setLoadingIssues(true);
    try {
      const [epicsRes, storiesRes, tasksRes, bugsRes] = await Promise.all([
        authorizedFetch(`${API_URL}/projects/${projectId}/epics`),
        authorizedFetch(`${API_URL}/projects/${projectId}/stories`),
        authorizedFetch(`${API_URL}/projects/${projectId}/tasks`),
        authorizedFetch(`${API_URL}/projects/${projectId}/bugs`),
      ]);

      if (epicsRes.ok) {
        setEpics(await epicsRes.json());
      }
      if (storiesRes.ok) {
        setStories(await storiesRes.json());
      }
      if (tasksRes.ok) {
        const taskItems: Task[] = await tasksRes.json();
        const bugItems: WorkItem[] = bugsRes.ok
          ? (await bugsRes.json()).map((bug: Bug) => ({
              ...bug,
              type: "bug" as const,
              taskKey: bug.bugKey,
              progress: bug.progress ?? 0,
              remainingHours: bug.remainingHours ?? null,
              subtasks: [],
            }))
          : [];
        setTasks([...taskItems.map((task) => ({ ...task, type: "task" as const })), ...bugItems]);
      }
    } catch (err) {
      console.error("Lỗi khi tải issues:", err);
      showToast("Không thể tải dữ liệu issue của dự án.", {
        title: "Tải dữ liệu thất bại",
        variant: "error",
      });
    } finally {
      setLoadingIssues(false);
    }
  };

  useEffect(() => {
    if (!selectedProject) {
      setEpics([]);
      setStories([]);
      setTasks([]);
      setActiveIssue(null);
      setShowDetailModal(false);
      return;
    }
    void fetchIssues(selectedProject.id);
  }, [selectedProject]);

  const resetCreateIssueForm = () => {
    setCreateIssueError(null);
    setCreateIssueTitle("");
    setCreateIssueDesc("");
    setCreateIssuePriority("normal");
    setCreateIssueStatusId("");
    setCreateIssueProgress(0);
    setCreateIssueAssigneeId("");
    setCreateIssueEpicId("");
    setCreateIssueStoryId("");
    setCreateIssueTaskId("");
    setCreateIssueLockedParent(null);
    setCreateIssueSeverity("major");
    setCreateIssueLinkedTaskId("");
    setCreateIssueEstHours(0);
    setCreateIssueActualHours(0);
    setCreateIssueStoryPoints(0);
    setCreateIssueStartDate("");
    setCreateIssueDueDate("");
    setCreateIssueActualDate("");
    setCreateIssueLabels("");
  };

  const openCreateIssueModal = ({
    type,
    allowedTypes,
    epicId = "",
    storyId = "",
    taskId = "",
  }: {
    type: CreateIssueType;
    allowedTypes: CreateIssueType[];
    epicId?: string;
    storyId?: string;
    taskId?: string;
  }) => {
    resetCreateIssueForm();
    setCreateIssueAllowedTypes(allowedTypes);
    setCreateIssueType(type);
    setCreateIssueEpicId(epicId);
    setCreateIssueStoryId(storyId);
    setCreateIssueTaskId(taskId);
    setCreateIssueLockedParent(taskId ? "task" : storyId ? "story" : epicId ? "epic" : null);
    setShowCreateIssueModal(true);
  };

  const handleDragStart = (e: React.DragEvent, id: string, type: IssueType) => {
    e.dataTransfer.setData("text/plain", JSON.stringify({ id, type }));
  };

  const handleDrop = async (e: React.DragEvent, statusId: string) => {
    e.preventDefault();
    if (!selectedProject) return;

    const dataStr = e.dataTransfer.getData("text/plain");
    if (!dataStr) return;

    try {
      const { id, type } = JSON.parse(dataStr) as { id: string; type: IssueType };
      const draggedIssue =
        type === "epic"
          ? epics.find((item) => item.id === id)
          : type === "story"
          ? stories.find((item) => item.id === id)
          : type === "task" || type === "bug"
          ? tasks.find((item) => item.id === id)
          : null;

      if (
        !validateParentDoneTransition({
          issue: draggedIssue,
          nextStatusId: statusId,
          context: issueRuleContext,
          onInvalid: (message) =>
            showToast(message, {
              title: "Không thể chuyển trạng thái",
              variant: "error",
            }),
        })
      ) {
        return;
      }

      if (type === "epic") {
        setEpics((prev) => prev.map((item) => (item.id === id ? { ...item, statusId } : item)));
      } else if (type === "story") {
        setStories((prev) => prev.map((item) => (item.id === id ? { ...item, statusId } : item)));
      } else if (type === "task" || type === "bug") {
        setTasks((prev) => prev.map((item) => (item.id === id ? { ...item, statusId } : item)));
      } else if (type === "subtask") {
        setTasks((prev) =>
          prev.map((task) => ({
            ...task,
            subtasks: task.subtasks?.map((subtask) =>
              subtask.id === id ? { ...subtask, statusId } : subtask
            ),
          }))
        );
      }

      let url = "";
      if (type === "epic") {
        url = `${API_URL}/projects/${selectedProject.id}/epics/${id}`;
      } else if (type === "story") {
        url = `${API_URL}/projects/${selectedProject.id}/stories/${id}`;
      } else if (type === "task" || type === "bug") {
        url =
          type === "bug"
            ? `${API_URL}/projects/${selectedProject.id}/bugs/${id}`
            : `${API_URL}/projects/${selectedProject.id}/tasks/${id}`;
      } else if (type === "subtask") {
        const parentTask = tasks.find((task) =>
          task.subtasks?.some((subtask) => subtask.id === id)
        );
        if (parentTask) {
          url = `${API_URL}/projects/${selectedProject.id}/tasks/${parentTask.id}/subtasks/${id}`;
        }
      }

      if (!url) return;

      const res = await authorizedFetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ statusId }),
      });

      if (!res.ok) {
        await fetchIssues(selectedProject.id);
        showToast("Không thể cập nhật trạng thái trên kanban.", {
          title: "Cập nhật thất bại",
          variant: "error",
        });
        return;
      }

      showToast("Đã cập nhật trạng thái issue.", {
        title: "Cập nhật thành công",
        variant: "success",
      });
    } catch (err) {
      console.error("Lỗi kéo thả:", err);
      await fetchIssues(selectedProject.id);
      showToast("Không thể kéo thả issue trên kanban.", {
        title: "Kéo thả thất bại",
        variant: "error",
      });
    }
  };

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !createIssueTitle.trim()) return;

    setCreatingIssue(true);
    setCreateIssueError(null);

    try {
      let url = "";
      const body: Record<string, any> = {
        title: createIssueTitle.trim(),
        description: createIssueDesc.trim() || undefined,
        priority: createIssuePriority,
        statusId: createIssueStatusId || initialCreateIssueStatusId || undefined,
        progress: createIssueProgress,
        assigneeId: createIssueAssigneeId || null,
        startDate: createIssueStartDate || undefined,
        dueDate: createIssueDueDate || undefined,
        closedAt: createIssueActualDate || undefined,
        labels: createIssueLabels
          ? createIssueLabels
              .split(",")
              .map((label) => label.trim())
              .filter(Boolean)
          : [],
      };

      if (createIssueType === "epic") {
        url = `${API_URL}/projects/${selectedProject.id}/epics`;
        body.storyPoints = createIssueStoryPoints ? Number(createIssueStoryPoints) : null;
      } else if (createIssueType === "story") {
        url = `${API_URL}/projects/${selectedProject.id}/stories`;
        body.epicId = createIssueEpicId || null;
        body.storyPoints = createIssueStoryPoints ? Number(createIssueStoryPoints) : null;
      } else if (createIssueType === "task") {
        url = `${API_URL}/projects/${selectedProject.id}/tasks`;
        body.storyId = createIssueStoryId;
        body.estimatedHours = createIssueEstHours ? Number(createIssueEstHours) : null;
        body.loggedHours = createIssueActualHours ? Number(createIssueActualHours) : 0;
        body.type = "task";
      } else if (createIssueType === "bug") {
        url = `${API_URL}/projects/${selectedProject.id}/bugs`;
        body.storyId = createIssueStoryId || null;
        body.linkedTaskId = createIssueLinkedTaskId || null;
        body.severity = createIssueSeverity;
        body.estimatedHours = createIssueEstHours ? Number(createIssueEstHours) : null;
        body.loggedHours = createIssueActualHours ? Number(createIssueActualHours) : 0;
      } else if (createIssueType === "subtask") {
        const parentTask = tasks.find(
          (task) => task.type === "task" && task.id === createIssueTaskId
        );
        if (!parentTask) {
          throw new Error("Vui lòng chọn một Task cha hợp lệ trước khi tạo Subtask.");
        }
        url = `${API_URL}/projects/${selectedProject.id}/tasks/${createIssueTaskId}/subtasks`;
        body.estimatedHours = createIssueEstHours ? Number(createIssueEstHours) : null;
        body.loggedHours = createIssueActualHours ? Number(createIssueActualHours) : 0;
      }

      const res = await authorizedFetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể tạo issue");
      }

      resetCreateIssueForm();
      setShowCreateIssueModal(false);
      await fetchIssues(selectedProject.id);
      showToast("Đã tạo issue mới.", {
        title: "Tạo issue thành công",
        variant: "success",
      });
    } catch (err: any) {
      setCreateIssueError(err.message);
      showToast(err.message || "Không thể tạo issue.", {
        title: "Tạo issue thất bại",
        variant: "error",
      });
    } finally {
      setCreatingIssue(false);
    }
  };

  const handleContextualCreate = (
    type: "task" | "bug" | "story" | "epic",
    parentId: string,
    allowedTypes?: CreateIssueType[]
  ) => {
    const resolvedAllowedTypes =
      allowedTypes && allowedTypes.length > 0 ? allowedTypes : [type];

    if (type === "task" || type === "bug") {
      openCreateIssueModal({
        type,
        allowedTypes: resolvedAllowedTypes,
        storyId: parentId,
      });
      return;
    }

    if (type === "story") {
      openCreateIssueModal({
        type: "story",
        allowedTypes: resolvedAllowedTypes,
        epicId: parentId,
      });
      return;
    }

    openCreateIssueModal({
      type: "epic",
      allowedTypes: resolvedAllowedTypes,
    });
  };

  const handleUpdateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !activeIssue) return;

    if (
      !validateParentDoneTransition({
        issue: activeIssue,
        nextStatusId: activeIssue.statusId,
        context: issueRuleContext,
        onInvalid: (message) =>
          showToast(message, {
            title: "Không thể chuyển trạng thái",
            variant: "error",
          }),
      })
    ) {
      return;
    }

    setUpdatingIssue(true);
    setDetailError(null);

    try {
      let url = "";
      const body: Record<string, any> = {
        title: activeIssue.title.trim(),
        description: activeIssue.description ? activeIssue.description.trim() : null,
        priority: activeIssue.priority,
        progress: activeIssue.progress !== undefined ? Number(activeIssue.progress) : 0,
        assigneeId: activeIssue.assigneeId || null,
        statusId: activeIssue.statusId,
        startDate: activeIssue.startDate || null,
        dueDate: activeIssue.dueDate || null,
        closedAt: activeIssue.closedAt || null,
        labels: activeIssue.labels
          ? Array.isArray(activeIssue.labels)
            ? activeIssue.labels
            : activeIssue.labels
                .split(",")
                .map((label: string) => label.trim())
                .filter(Boolean)
          : [],
      };

      if (activeIssue.type === "epic") {
        url = `${API_URL}/projects/${selectedProject.id}/epics/${activeIssue.id}`;
        body.storyPoints = activeIssue.storyPoints ? Number(activeIssue.storyPoints) : null;
      } else if (activeIssue.type === "story") {
        url = `${API_URL}/projects/${selectedProject.id}/stories/${activeIssue.id}`;
        body.epicId = activeIssue.epicId || null;
        body.storyPoints = activeIssue.storyPoints ? Number(activeIssue.storyPoints) : null;
      } else if (activeIssue.type === "task") {
        url = `${API_URL}/projects/${selectedProject.id}/tasks/${activeIssue.id}`;
        body.storyId = activeIssue.storyId;
        body.estimatedHours = activeIssue.estimatedHours
          ? Number(activeIssue.estimatedHours)
          : null;
        body.loggedHours = activeIssue.loggedHours ? Number(activeIssue.loggedHours) : 0;
        body.type = "task";
      } else if (activeIssue.type === "bug") {
        url = `${API_URL}/projects/${selectedProject.id}/bugs/${activeIssue.id}`;
        body.storyId = activeIssue.storyId || null;
        body.linkedTaskId = activeIssue.linkedTaskId || null;
        body.severity = activeIssue.severity || "major";
        body.estimatedHours = activeIssue.estimatedHours
          ? Number(activeIssue.estimatedHours)
          : null;
        body.loggedHours = activeIssue.loggedHours ? Number(activeIssue.loggedHours) : 0;
      } else if (activeIssue.type === "subtask") {
        url = `${API_URL}/projects/${selectedProject.id}/tasks/${activeIssue.taskId}/subtasks/${activeIssue.id}`;
        body.estimatedHours = activeIssue.estimatedHours
          ? Number(activeIssue.estimatedHours)
          : null;
        body.loggedHours = activeIssue.loggedHours ? Number(activeIssue.loggedHours) : 0;
      }

      const res = await authorizedFetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      let data: any = {};
      if (res.status !== 204) {
        try {
          data = await res.json();
        } catch {}
      }

      if (!res.ok) {
        throw new Error(data.error || "Không thể cập nhật issue");
      }

      setShowDetailModal(false);
      setActiveIssue(null);
      await fetchIssues(selectedProject.id);
      showToast("Đã lưu thay đổi issue.", {
        title: "Cập nhật thành công",
        variant: "success",
      });
    } catch (err: any) {
      setDetailError(err.message);
      showToast(err.message || "Không thể cập nhật issue.", {
        title: "Cập nhật thất bại",
        variant: "error",
      });
    } finally {
      setUpdatingIssue(false);
    }
  };

  const handleDeleteIssue = async (issue = activeIssue) => {
    if (!selectedProject || !issue) return;

    setUpdatingIssue(true);
    setDetailError(null);

    try {
      let url = "";
      if (issue.type === "epic") {
        url = `${API_URL}/projects/${selectedProject.id}/epics/${issue.id}`;
      } else if (issue.type === "story") {
        url = `${API_URL}/projects/${selectedProject.id}/stories/${issue.id}`;
      } else if (issue.type === "task") {
        url = `${API_URL}/projects/${selectedProject.id}/tasks/${issue.id}`;
      } else if (issue.type === "bug") {
        url = `${API_URL}/projects/${selectedProject.id}/bugs/${issue.id}`;
      } else if (issue.type === "subtask") {
        url = `${API_URL}/projects/${selectedProject.id}/tasks/${issue.taskId}/subtasks/${issue.id}`;
      }

      const res = await authorizedFetch(url, {
        method: "DELETE",
      });

      let data: any = {};
      if (res.status !== 204) {
        try {
          data = await res.json();
        } catch {}
      }

      if (!res.ok) {
        throw new Error(data.error || "Không thể xóa issue");
      }

      setShowDetailModal(false);
      setActiveIssue(null);
      await fetchIssues(selectedProject.id);
      showToast("Đã xóa issue.", {
        title: "Xóa thành công",
        variant: "success",
      });
    } catch (err: any) {
      setDetailError(err.message);
      showToast(err.message || "Không thể xóa issue.", {
        title: "Xóa thất bại",
        variant: "error",
      });
    } finally {
      setUpdatingIssue(false);
    }
  };

  const handleOpenCreateSubtask = (taskId: string) => {
    const parentTask = tasks.find((task) => task.type === "task" && task.id === taskId);
    if (!parentTask) {
      showToast("Chỉ có Task mới tạo được Subtask.", {
        title: "Không thể tạo Subtask",
        variant: "error",
      });
      return;
    }

    openCreateIssueModal({
      type: "subtask",
      allowedTypes: ["subtask"],
      taskId,
    });
  };

  const handleEditSubtask = (subtask: any, parentTaskId: string) => {
    setActiveIssue({ ...subtask, type: "subtask", taskId: subtask.taskId || parentTaskId });
  };

  const handleToggleSubtaskStatus = async (
    subtask: any,
    checked: boolean,
    parentTaskId: string
  ) => {
    if (!selectedProject) return;

    const targetState = states.find((state) => state.category === (checked ? "DONE" : "TODO"));
    if (!targetState) {
      showToast("Workflow chưa có trạng thái phù hợp để cập nhật subtask.", {
        title: "Cập nhật thất bại",
        variant: "error",
      });
      return;
    }

    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/tasks/${parentTaskId}/subtasks/${subtask.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ statusId: targetState.id }),
        }
      );

      if (!res.ok) {
        showToast("Không thể cập nhật trạng thái subtask.", {
          title: "Cập nhật thất bại",
          variant: "error",
        });
        return;
      }

      const newSubtask = await res.json();
      setActiveIssue((prev: any) => {
        if (!prev) return prev;
        if ((prev.type === "task" || prev.type === "bug") && prev.id === parentTaskId) {
          return {
            ...prev,
            subtasks: (prev.subtasks || []).map((item: any) =>
              item.id === subtask.id ? newSubtask : item
            ),
          };
        }
        if (prev.type === "subtask" && prev.id === subtask.id) {
          return { ...prev, ...newSubtask, type: "subtask", taskId: parentTaskId };
        }
        return prev;
      });
      await fetchIssues(selectedProject.id);
      showToast("Đã cập nhật trạng thái subtask.", {
        title: "Cập nhật thành công",
        variant: "success",
      });
    } catch (err) {
      console.error(err);
      showToast("Không thể cập nhật trạng thái subtask.", {
        title: "Cập nhật thất bại",
        variant: "error",
      });
    }
  };

  const handleDeleteSubtask = async (subtask: any, parentTaskId: string) => {
    if (!selectedProject) return;

    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/tasks/${parentTaskId}/subtasks/${subtask.id}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        showToast("Không thể xóa subtask.", {
          title: "Xóa thất bại",
          variant: "error",
        });
        return;
      }

      setActiveIssue((prev: any) => {
        if (!prev) return prev;
        if ((prev.type === "task" || prev.type === "bug") && prev.id === parentTaskId) {
          return {
            ...prev,
            subtasks: (prev.subtasks || []).filter((item: any) => item.id !== subtask.id),
          };
        }
        if (prev.type === "subtask" && prev.id === subtask.id) {
          setShowDetailModal(false);
          return null;
        }
        return prev;
      });
      await fetchIssues(selectedProject.id);
      showToast("Đã xóa subtask.", {
        title: "Xóa thành công",
        variant: "success",
      });
    } catch (err) {
      console.error(err);
      showToast("Không thể xóa subtask.", {
        title: "Xóa thất bại",
        variant: "error",
      });
    }
  };

  return {
    epics,
    stories,
    tasks,
    loadingIssues,
    issueFilterType,
    setIssueFilterType,
    showCreateIssueModal,
    setShowCreateIssueModal,
    createIssueType,
    setCreateIssueType,
    createIssueAllowedTypes,
    createIssueTitle,
    setCreateIssueTitle,
    createIssueDesc,
    setCreateIssueDesc,
    createIssuePriority,
    setCreateIssuePriority,
    createIssueStatusId,
    setCreateIssueStatusId,
    createIssueProgress,
    setCreateIssueProgress,
    createIssueAssigneeId,
    setCreateIssueAssigneeId,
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
    creatingIssue,
    createIssueError,
    setCreateIssueError,
    activeIssue,
    setActiveIssue,
    showDetailModal,
    setShowDetailModal,
    updatingIssue,
    detailError,
    initialCreateIssueStatusId,
    fetchIssues,
    openCreateIssueModal,
    handleDragStart,
    handleDrop,
    handleCreateIssue,
    handleContextualCreate,
    handleUpdateIssue,
    handleDeleteIssue,
    handleOpenCreateSubtask,
    handleEditSubtask,
    handleToggleSubtaskStatus,
    handleDeleteSubtask,
  };
};
