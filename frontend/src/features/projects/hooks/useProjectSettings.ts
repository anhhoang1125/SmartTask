import { useEffect, useState } from "react";
import type { Project } from "../../../types";
import { API_URL } from "../../../lib/api";

interface UseProjectSettingsParams {
  selectedProject: Project | null;
  setSelectedProject: React.Dispatch<React.SetStateAction<Project | null>>;
  fetchProjects: () => Promise<void>;
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

export const useProjectSettings = ({
  selectedProject,
  setSelectedProject,
  fetchProjects,
  authorizedFetch,
}: UseProjectSettingsParams) => {
  const [editProjName, setEditProjName] = useState("");
  const [editProjDesc, setEditProjDesc] = useState("");
  const [editProjStatus, setEditProjStatus] = useState("active");
  const [editProjStart, setEditProjStart] = useState("");
  const [editProjTarget, setEditProjTarget] = useState("");
  const [editSuccess, setEditSuccess] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [updatingProject, setUpdatingProject] = useState(false);

  useEffect(() => {
    if (!selectedProject) {
      setEditProjName("");
      setEditProjDesc("");
      setEditProjStatus("active");
      setEditProjStart("");
      setEditProjTarget("");
      setEditSuccess(null);
      setEditError(null);
      return;
    }

    setEditProjName(selectedProject.name);
    setEditProjDesc(selectedProject.description || "");
    setEditProjStatus(selectedProject.status);
    setEditProjStart(selectedProject.startDate ? selectedProject.startDate.split("T")[0] : "");
    setEditProjTarget(selectedProject.targetDate ? selectedProject.targetDate.split("T")[0] : "");
    setEditSuccess(null);
    setEditError(null);
  }, [selectedProject]);

  const syncProjectState = async (nextProject: Partial<Project>, successMessage: string) => {
    setSelectedProject((prev) => (prev ? { ...prev, ...nextProject } : null));
    setEditSuccess(successMessage);
    await fetchProjects();
  };

  const handleUpdateProjectSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    setEditError(null);
    setEditSuccess(null);
    setUpdatingProject(true);

    try {
      const res = await authorizedFetch(`${API_URL}/projects/${selectedProject.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: editProjName,
          description: editProjDesc,
          status: editProjStatus,
          startDate: editProjStart || null,
          targetDate: editProjTarget || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Lỗi cập nhật dự án");
      }

      await syncProjectState(data, "Cập nhật thông tin dự án thành công.");
    } catch (err: any) {
      setEditError(err.message);
    } finally {
      setUpdatingProject(false);
    }
  };

  const handleArchiveProject = async () => {
    if (!selectedProject) return;
    if (!window.confirm("Bạn có chắc chắn muốn lưu trữ dự án này không?")) return;

    setEditError(null);
    setEditSuccess(null);
    setUpdatingProject(true);

    try {
      const res = await authorizedFetch(`${API_URL}/projects/${selectedProject.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Lỗi lưu trữ dự án");
      }

      setEditProjStatus("archived");
      await syncProjectState(
        { status: "archived" },
        "Dự án đã được lưu trữ. Bạn có thể bỏ lưu trữ bất kỳ lúc nào trong phần cài đặt."
      );
    } catch (err: any) {
      setEditError(err.message || "Lỗi lưu trữ dự án");
    } finally {
      setUpdatingProject(false);
    }
  };

  const handleRestoreProject = async () => {
    if (!selectedProject) return;
    if (!window.confirm("Bạn có muốn bỏ lưu trữ và đưa dự án quay lại hoạt động không?")) return;

    setEditError(null);
    setEditSuccess(null);
    setUpdatingProject(true);

    try {
      const res = await authorizedFetch(`${API_URL}/projects/${selectedProject.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "active",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Lỗi bỏ lưu trữ dự án");
      }

      setEditProjStatus("active");
      await syncProjectState(data, "Dự án đã được bỏ lưu trữ và quay lại trạng thái hoạt động.");
    } catch (err: any) {
      setEditError(err.message);
    } finally {
      setUpdatingProject(false);
    }
  };

  return {
    editProjName,
    setEditProjName,
    editProjDesc,
    setEditProjDesc,
    editProjStatus,
    setEditProjStatus,
    editProjStart,
    setEditProjStart,
    editProjTarget,
    setEditProjTarget,
    editSuccess,
    setEditSuccess,
    editError,
    setEditError,
    updatingProject,
    handleUpdateProjectSettings,
    handleArchiveProject,
    handleRestoreProject,
  };
};
