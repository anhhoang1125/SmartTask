import { useEffect, useState } from "react";
import type { Project, WorkflowState } from "../../../types";
import { API_URL } from "../../../lib/api";

interface UseWorkflowStatesParams {
  selectedProject: Project | null;
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

type WorkflowToast = {
  title: string;
  message: string;
  variant?: "error" | "success" | "info";
} | null;

const DEFAULT_CUSTOM_STATE_CATEGORY = "IN_PROGRESS";

export const useWorkflowStates = ({
  selectedProject,
  authorizedFetch,
}: UseWorkflowStatesParams) => {
  const [states, setStates] = useState<WorkflowState[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [newStateName, setNewStateName] = useState("");
  const [newStateCategory, setNewStateCategory] = useState(DEFAULT_CUSTOM_STATE_CATEGORY);
  const [newStateColor, setNewStateColor] = useState("#737686");
  const [creatingState, setCreatingState] = useState(false);
  const [editingStateId, setEditingStateId] = useState<string | null>(null);
  const [editingStateName, setEditingStateName] = useState("");
  const [editingStateColor, setEditingStateColor] = useState("#737686");
  const [editingStateCategory, setEditingStateCategory] = useState(
    DEFAULT_CUSTOM_STATE_CATEGORY
  );
  const [savingState, setSavingState] = useState(false);
  const [workflowToast, setWorkflowToast] = useState<WorkflowToast>(null);
  const [pendingDeleteState, setPendingDeleteState] = useState<WorkflowState | null>(null);

  const showToast = (
    message: string,
    options?: { title?: string; variant?: "error" | "success" | "info" }
  ) => {
    setWorkflowToast({
      title: options?.title || "Thông báo",
      message,
      variant: options?.variant || "error",
    });
  };

  const dismissWorkflowToast = () => setWorkflowToast(null);

  const fetchStates = async (projectId: string) => {
    setLoadingStates(true);
    try {
      const res = await authorizedFetch(`${API_URL}/projects/${projectId}/workflows/states`);
      if (!res.ok) {
        showToast("Không thể tải danh sách trạng thái workflow.");
        return;
      }

      const data = await res.json();
      setStates(data);
    } catch (err) {
      console.error(err);
      showToast("Không thể tải danh sách trạng thái workflow.");
    } finally {
      setLoadingStates(false);
    }
  };

  useEffect(() => {
    if (!selectedProject) {
      setStates([]);
      return;
    }

    void fetchStates(selectedProject.id);
  }, [authorizedFetch, selectedProject]);

  const handleCreateState = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    const trimmedName = newStateName.trim();
    if (!trimmedName) {
      showToast("Tên trạng thái không được để trống.");
      return;
    }

    setCreatingState(true);

    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/workflows/states`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: trimmedName,
            category: newStateCategory,
            color: newStateColor,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể tạo trạng thái.");
      }

      setNewStateName("");
      setNewStateCategory(DEFAULT_CUSTOM_STATE_CATEGORY);
      setNewStateColor("#737686");
      showToast("Đã tạo trạng thái mới.", {
        title: "Tạo trạng thái thành công",
        variant: "success",
      });
      await fetchStates(selectedProject.id);
    } catch (err: any) {
      showToast(err.message || "Không thể tạo trạng thái.");
    } finally {
      setCreatingState(false);
    }
  };

  const handleUpdateState = async (stateId: string) => {
    if (!selectedProject) return;

    const trimmedName = editingStateName.trim();
    if (!trimmedName) {
      showToast("Tên trạng thái không được để trống.");
      return;
    }

    setSavingState(true);
    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/workflows/states/${stateId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: trimmedName,
            color: editingStateColor,
            category: editingStateCategory,
          }),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Không thể cập nhật trạng thái.");
      }

      setEditingStateId(null);
      showToast("Đã cập nhật trạng thái.", {
        title: "Cập nhật thành công",
        variant: "success",
      });
      await fetchStates(selectedProject.id);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Không thể cập nhật trạng thái.");
    } finally {
      setSavingState(false);
    }
  };

  const handleMoveState = async (stateId: string, targetPosition: number) => {
    if (!selectedProject) return;

    setSavingState(true);
    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/workflows/states/${stateId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            position: targetPosition,
          }),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Không thể đổi thứ tự trạng thái.");
      }

      await fetchStates(selectedProject.id);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Không thể đổi thứ tự trạng thái.");
    } finally {
      setSavingState(false);
    }
  };

  const requestDeleteState = (stateId: string) => {
    const state = states.find((item) => item.id === stateId) || null;
    setPendingDeleteState(state);
  };

  const cancelDeleteState = () => {
    setPendingDeleteState(null);
  };

  const confirmDeleteState = async () => {
    if (!selectedProject || !pendingDeleteState) return;

    setSavingState(true);
    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/workflows/states/${pendingDeleteState.id}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Không thể xóa trạng thái.");
      }

      setPendingDeleteState(null);
      showToast("Đã xóa trạng thái.", {
        title: "Xóa thành công",
        variant: "success",
      });
      await fetchStates(selectedProject.id);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Không thể xóa trạng thái.");
    } finally {
      setSavingState(false);
    }
  };

  return {
    states,
    loadingStates,
    newStateName,
    setNewStateName,
    newStateCategory,
    setNewStateCategory,
    newStateColor,
    setNewStateColor,
    creatingState,
    handleCreateState,
    editingStateId,
    setEditingStateId,
    editingStateName,
    setEditingStateName,
    editingStateColor,
    setEditingStateColor,
    editingStateCategory,
    setEditingStateCategory,
    savingState,
    handleUpdateState,
    handleMoveState,
    requestDeleteState,
    pendingDeleteState,
    cancelDeleteState,
    confirmDeleteState,
    workflowToast,
    dismissWorkflowToast,
    fetchStates,
  };
};
