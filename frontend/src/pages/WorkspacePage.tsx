import React, { useState, useMemo } from "react";
import type { Project } from "../types";
import { DashboardView } from "../components/DashboardView";
import { ROLE_LABELS, ROLE_BADGE_CLASSES } from "../hooks/useProjectRole";

interface WorkspacePageProps {
  currentTab: "dashboard" | "projects";
  user: any;
  searchQuery: string;
  filteredProjects: Project[];
  loadingProjects: boolean;
  onNavigate: (tab: "dashboard" | "projects") => void;
  onOpenCreateProject: () => void;
  onSelectProject: (project: Project) => void;
}

const projectStatusLabel: Record<string, string> = {
  active: "Đang hoạt động",
  suspended: "Tạm dừng",
  archived: "Đã lưu trữ",
};

export const WorkspacePage: React.FC<WorkspacePageProps> = ({
  currentTab,
  user,
  searchQuery,
  filteredProjects,
  loadingProjects,
  onNavigate,
  onOpenCreateProject,
  onSelectProject,
}) => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filterRole, setFilterRole] = useState<"all" | "owner" | "member">("all");

  const displayedProjects = useMemo(() => {
    return filteredProjects.filter((p) => {
      if (filterRole === "owner" && p.role !== "owner") return false;
      if (filterRole === "member" && p.role === "owner") return false;
      return true;
    });
  }, [filteredProjects, filterRole]);

  if (currentTab === "dashboard") {
    return (
      <div className="space-y-6">
        <DashboardView
          user={user}
          projects={filteredProjects}
          onNavigate={onNavigate}
          onSelectProject={onSelectProject}
          onOpenCreateProject={onOpenCreateProject}
        />
      </div>
    );
  }

  const ownerCount = filteredProjects.filter((p) => p.role === "owner").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300 text-on-surface">
      {/* 1. Page Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant/60">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-on-surface tracking-tight flex items-center gap-2.5">
              <span className="material-symbols-outlined text-primary text-[26px]">folder</span>
              Danh sách Dự án
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20 shadow-2xs">
              {filteredProjects.length} Dự án
            </span>
          </div>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Quản lý và truy cập tất cả các dự án trong không gian làm việc của bạn.
          </p>
        </div>

        <button
          onClick={onOpenCreateProject}
          className="px-5 py-2.5 bg-primary hover:bg-primary/90 text-on-primary text-xs font-bold rounded-xl transition-all shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 cursor-pointer flex items-center gap-2 self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Tạo dự án mới</span>
        </button>
      </div>

      {/* 2. Sleek Filter Bar & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/80 p-3 shadow-2xs">
        {/* Role Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setFilterRole("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              filterRole === "all"
                ? "bg-primary text-on-primary shadow-xs"
                : "bg-surface text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            Tất cả ({filteredProjects.length})
          </button>
          <button
            onClick={() => setFilterRole("owner")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              filterRole === "owner"
                ? "bg-primary text-on-primary shadow-xs"
                : "bg-surface text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            Tôi quản trị ({ownerCount})
          </button>
          <button
            onClick={() => setFilterRole("member")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              filterRole === "member"
                ? "bg-primary text-on-primary shadow-xs"
                : "bg-surface text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            Thành viên ({filteredProjects.length - ownerCount})
          </button>
        </div>

        {/* Grid / List View Toggle */}
        <div className="flex items-center gap-1 rounded-xl border border-outline-variant/80 p-1 bg-surface">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center ${
              viewMode === "grid"
                ? "bg-primary text-on-primary shadow-2xs font-bold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
            title="Hiển thị dạng Thẻ (Grid)"
          >
            <span className="material-symbols-outlined text-[18px]">grid_view</span>
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center ${
              viewMode === "list"
                ? "bg-primary text-on-primary shadow-2xs font-bold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
            title="Hiển thị dạng Bảng (List)"
          >
            <span className="material-symbols-outlined text-[18px]">format_list_bulleted</span>
          </button>
        </div>
      </div>

      {/* 3. Main Projects Display */}
      {loadingProjects ? (
        <div className="py-20 rounded-2xl text-center space-y-3 border border-outline-variant/80 bg-surface-container-lowest">
          <span className="w-8 h-8 border-3 border-outline-variant border-t-primary rounded-full animate-spin inline-block" />
          <p className="text-xs text-on-surface-variant font-medium">Đang tải danh sách dự án...</p>
        </div>
      ) : displayedProjects.length === 0 ? (
        <div className="py-16 rounded-2xl border border-dashed border-outline-variant/80 text-center space-y-3 bg-surface-container-lowest">
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">folder_off</span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-on-surface">Không tìm thấy dự án phù hợp</h3>
            <p className="text-xs text-on-surface-variant mt-1 max-w-sm mx-auto">
              {searchQuery
                ? "Không có dự án nào khớp với từ khóa tìm kiếm của bạn."
                : "Chưa có dự án nào trong mục này. Hãy bắt đầu bằng cách tạo dự án mới."}
            </p>
          </div>
          {!searchQuery && (
            <button
              onClick={onOpenCreateProject}
              className="px-4 py-2 bg-primary text-on-primary text-xs font-semibold rounded-xl hover:bg-primary/90 transition-all cursor-pointer inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Tạo dự án mới ngay</span>
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW CARDS */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedProjects.map((project) => (
            <div
              key={project.id}
              onClick={() => onSelectProject(project)}
              className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/80 p-5 flex flex-col justify-between space-y-4 hover:border-primary/60 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer relative overflow-hidden"
            >
              {/* Subtle Gradient Accent Header */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-blue-500 to-primary/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="space-y-3">
                {/* Key Badge & Status Pill */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-extrabold bg-primary/10 text-primary border border-primary/20 shadow-2xs">
                    {project.key}
                  </span>

                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {projectStatusLabel[project.status] || project.status}
                  </span>
                </div>

                {/* Project Title & Description */}
                <div>
                  <h3 className="text-base font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                    {project.name}
                  </h3>
                  <p className="text-xs text-on-surface-variant line-clamp-2 mt-1 min-h-[34px] leading-relaxed">
                    {project.description || "Không có mô tả chi tiết."}
                  </p>
                </div>
              </div>

              {/* Card Footer Info */}
              <div className="pt-3 border-t border-outline-variant/50 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant text-[11px]">Vai trò của bạn:</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${
                      ROLE_BADGE_CLASSES[project.role] || "bg-surface-container-high text-on-surface border border-outline-variant/60"
                    }`}
                  >
                    {ROLE_LABELS[project.role] || project.role}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-on-surface-variant pt-0.5">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                    <span>
                      {project.startDate
                        ? new Date(project.startDate).toLocaleDateString("vi-VN")
                        : "N/A"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="material-symbols-outlined text-[14px]">group</span>
                    <span>
                      <strong className="text-on-surface font-bold">{project.memberCount}</strong> thành viên
                    </span>
                  </div>
                </div>

                {/* Primary CTA Button */}
                <button
                  className="w-full py-2 bg-primary/10 hover:bg-primary text-primary hover:text-on-primary text-xs font-bold rounded-xl border border-primary/25 transition-all cursor-pointer flex items-center justify-center gap-1.5 group-hover:bg-primary group-hover:text-on-primary group-hover:border-primary group-hover:shadow-md shadow-primary/10 mt-1"
                >
                  <span>Mở dự án</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* LIST TABLE VIEW */
        <div className="rounded-2xl border border-outline-variant/80 overflow-hidden bg-surface-container-lowest shadow-2xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-container-high/60 border-b border-outline-variant/80 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                <th className="py-3.5 px-4">Mã Key</th>
                <th className="py-3.5 px-4">Tên Dự Án</th>
                <th className="py-3.5 px-4">Trạng thái</th>
                <th className="py-3.5 px-4">Vai trò</th>
                <th className="py-3.5 px-4">Thành viên</th>
                <th className="py-3.5 px-4">Ngày bắt đầu</th>
                <th className="py-3.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {displayedProjects.map((project) => (
                <tr
                  key={project.id}
                  onClick={() => onSelectProject(project)}
                  className="hover:bg-surface-container-high/40 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-4 font-mono font-bold text-primary">{project.key}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-on-surface hover:text-primary transition-colors">{project.name}</div>
                    {project.description && (
                      <div className="text-xs text-on-surface-variant line-clamp-1 max-w-xs mt-0.5">
                        {project.description}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 border border-emerald-500/30 inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {projectStatusLabel[project.status] || project.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ROLE_BADGE_CLASSES[project.role] || ""}`}>
                      {ROLE_LABELS[project.role] || project.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-on-surface">{project.memberCount}</td>
                  <td className="py-3.5 px-4 text-on-surface-variant">
                    {project.startDate
                      ? new Date(project.startDate).toLocaleDateString("vi-VN")
                      : "N/A"}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProject(project);
                      }}
                      className="px-3 py-1.5 bg-primary/10 hover:bg-primary text-primary hover:text-on-primary rounded-lg border border-primary/30 transition-all cursor-pointer font-semibold text-xs inline-flex items-center gap-1"
                    >
                      <span>Vào dự án</span>
                      <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
