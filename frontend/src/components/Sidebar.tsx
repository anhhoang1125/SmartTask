import React from "react";
import type { Project } from "../types";
import logoSrc from "../assets/logodark.png";

interface SidebarProps {
  currentTab: "dashboard" | "projects";
  setCurrentTab: (val: "dashboard" | "projects") => void;
  selectedProject: Project | null;
  setSelectedProject: (val: Project | null) => void;
  activeProjectTab: "kanban" | "backlog" | "bugs" | "mytasks" | "sprints" | "releases" | "members" | "workflows" | "settings" | "reports";
  setActiveProjectTab: (
    val: "kanban" | "backlog" | "bugs" | "mytasks" | "sprints" | "releases" | "members" | "workflows" | "settings" | "reports"
  ) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  selectedProject,
  setSelectedProject,
  activeProjectTab,
  setActiveProjectTab,
}) => {


  return (
    <aside className="w-sidebar-width h-screen border-r border-outline-variant bg-surface-container-lowest flex flex-col py-4 gap-1 flex-shrink-0 hidden md:flex z-10">
      <div className="px-gutter mb-6 flex items-center gap-3">
        <img
          src={logoSrc}
          alt="SmartTask Logo"
          className="w-10 h-10 object-contain rounded-lg"
        />
        <div>
          <h2
            className="font-bold text-on-surface truncate max-w-[150px] uppercase"
            style={{
              fontSize: "12.5px",
              letterSpacing: "0.14em",
              fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
            }}
          >
            SmartTask
          </h2>
          <p
            className="font-medium text-on-surface-variant uppercase tracking-widest"
            style={{ fontSize: "10px" }}
          >
            Workspace
          </p>
        </div>
      </div>

      <nav className="flex-1 flex flex-col gap-unit px-unit">
        {!selectedProject ? (
          <>
            <button
              onClick={() => setCurrentTab("dashboard")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                currentTab === "dashboard"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                dashboard
              </span>
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setCurrentTab("projects")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                currentTab === "projects"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                folder_open
              </span>
              <span>Projects</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setSelectedProject(null)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-primary hover:bg-primary/10 transition-all text-[13.5px] font-semibold text-left cursor-pointer mb-2"
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                arrow_back
              </span>
              <span>Tất cả dự án</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("backlog")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "backlog"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                account_tree
              </span>
              <span>Backlog</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("kanban")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "kanban"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                view_week
              </span>
              <span>Board</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("bugs")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "bugs"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-rose-500" style={{ fontSize: "19px" }}>
                bug_report
              </span>
              <span>Bugs</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("mytasks")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "mytasks"
                  ? "border-l-2 border-primary bg-surface-container text-on-surface font-bold"
                  : "text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-on-surface" style={{ fontSize: "19px" }}>
                assignment_ind
              </span>
              <span className="text-on-surface">My tasks</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("sprints")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "sprints"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-on-surface" style={{ fontSize: "19px" }}>
                directions_run
              </span>
              <span className="text-on-surface">Sprints</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("releases")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "releases"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                new_releases
              </span>
              <span>Releases</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("members")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "members"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                groups
              </span>
              <span>Members</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("workflows")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "workflows"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                schema
              </span>
              <span>Workflow</span>
            </button>

            <button
              onClick={() => setActiveProjectTab("settings")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "settings"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                settings
              </span>
              <span>Settings</span>
            </button>
            <button
              onClick={() => setActiveProjectTab("reports")}
              className={`flex w-full items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-200 text-[13.5px] font-semibold cursor-pointer ${
                activeProjectTab === "reports"
                  ? "border-l-2 border-primary bg-surface-container text-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "19px" }}>
                bar_chart
              </span>
              <span>Reports</span>
            </button>
          </>
        )}
      </nav>


    </aside>
  );
};
