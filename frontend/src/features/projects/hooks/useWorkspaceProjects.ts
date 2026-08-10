import { useEffect, useMemo, useState } from "react";
import type { Project } from "../../../types";
import { API_URL } from "../../../lib/api";

const CURRENT_TAB_KEY = "smarttask_current_tab";
const SELECTED_PROJECT_KEY = "smarttask_selected_project";
const ACTIVE_PROJECT_TAB_KEY = "smarttask_active_project_tab";

type WorkspaceTab = "dashboard" | "projects";
type ProjectTab = "kanban" | "backlog" | "bugs" | "mytasks" | "sprints" | "releases" | "members" | "workflows" | "settings" | "reports";

interface UseWorkspaceProjectsParams {
  accessToken: string | null;
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

export const useWorkspaceProjects = ({
  accessToken,
  authorizedFetch,
}: UseWorkspaceProjectsParams) => {
  const [currentTab, setCurrentTab] = useState<WorkspaceTab>(
    () => (localStorage.getItem(CURRENT_TAB_KEY) as WorkspaceTab) || "dashboard"
  );
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(() => {
    const saved = localStorage.getItem(SELECTED_PROJECT_KEY);
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [activeProjectTab, setActiveProjectTab] = useState<ProjectTab>(
    () => (localStorage.getItem(ACTIVE_PROJECT_TAB_KEY) as ProjectTab) || "backlog"
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjName, setNewProjName] = useState("");
  const [newProjKey, setNewProjKey] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");
  const [newProjStart, setNewProjStart] = useState("");
  const [newProjTarget, setNewProjTarget] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await authorizedFetch(`${API_URL}/projects`);
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      void fetchProjects();
    }
  }, [accessToken]);

  useEffect(() => {
    localStorage.setItem(CURRENT_TAB_KEY, currentTab);
  }, [currentTab]);

  useEffect(() => {
    if (selectedProject) {
      localStorage.setItem(SELECTED_PROJECT_KEY, JSON.stringify(selectedProject));
      return;
    }
    localStorage.removeItem(SELECTED_PROJECT_KEY);
  }, [selectedProject]);

  useEffect(() => {
    localStorage.setItem(ACTIVE_PROJECT_TAB_KEY, activeProjectTab);
  }, [activeProjectTab]);

  useEffect(() => {
    if (!selectedProject || projects.length === 0) return;

    const currentProject = projects.find((project) => project.id === selectedProject.id);
    if (!currentProject) {
      setSelectedProject(null);
      return;
    }

    if (JSON.stringify(currentProject) !== JSON.stringify(selectedProject)) {
      setSelectedProject(currentProject);
    }
  }, [projects, selectedProject]);

  const handleNameChange = (value: string) => {
    setNewProjName(value);
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    setNewProjKey(cleaned.slice(0, 4));
  };

  const resetCreateProjectForm = () => {
    setNewProjName("");
    setNewProjKey("");
    setNewProjDesc("");
    setNewProjStart("");
    setNewProjTarget("");
    setCreateError(null);
  };

  const closeCreateProjectModal = () => {
    setShowCreateModal(false);
    setCreateError(null);
  };

  const openCreateProjectModal = () => {
    setCreateError(null);
    setShowCreateModal(true);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);

    try {
      const res = await authorizedFetch(`${API_URL}/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newProjName,
          key: newProjKey,
          description: newProjDesc,
          startDate: newProjStart || undefined,
          targetDate: newProjTarget || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể tạo dự án");
      }

      await fetchProjects();
      resetCreateProjectForm();
      setShowCreateModal(false);
    } catch (err: any) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setActiveProjectTab("backlog");
  };

  const filteredProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          project.key.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [projects, searchQuery]
  );

  return {
    currentTab,
    setCurrentTab,
    projects,
    loadingProjects,
    searchQuery,
    setSearchQuery,
    selectedProject,
    setSelectedProject,
    activeProjectTab,
    setActiveProjectTab,
    showCreateModal,
    openCreateProjectModal,
    closeCreateProjectModal,
    newProjName,
    setNewProjName,
    newProjKey,
    setNewProjKey,
    newProjDesc,
    setNewProjDesc,
    newProjStart,
    setNewProjStart,
    newProjTarget,
    setNewProjTarget,
    createError,
    setCreateError,
    creating,
    handleNameChange,
    handleCreateProject,
    handleSelectProject,
    filteredProjects,
    fetchProjects,
  };
};
