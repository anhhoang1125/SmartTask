import React, { useMemo } from "react";
import type { Project } from "../types";
import { ROLE_LABELS, ROLE_BADGE_CLASSES } from "../hooks/useProjectRole";

interface DashboardViewProps {
  user: any;
  projects?: Project[];
  onNavigate: (tab: "dashboard" | "projects") => void;
  onSelectProject?: (project: Project) => void;
  onOpenCreateProject?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  projects = [],
  onNavigate,
  onSelectProject,
  onOpenCreateProject,
}) => {
  const today = new Date();

  const stats = useMemo(() => {
    const total = projects.length;
    const active = projects.filter((p) => p.status === "active").length;
    const owned = projects.filter((p) => p.role === "owner").length;
    const totalMembers = projects.reduce((acc, p) => acc + (p.memberCount || 1), 0);

    const overdue = projects.filter((p) => {
      if (!p.targetDate || p.status !== "active") return false;
      return new Date(p.targetDate) < today;
    });

    const dueSoon = projects.filter((p) => {
      if (!p.targetDate || p.status !== "active") return false;
      const target = new Date(p.targetDate);
      const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 7;
    });

    return { total, active, owned, totalMembers, overdue, dueSoon };
  }, [projects]);

  const recentProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);
  }, [projects]);

  const getDaysUntilDue = (targetDate: string | null) => {
    if (!targetDate) return null;
    return Math.ceil((new Date(targetDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const hour = today.getHours();
  const greeting = hour < 12 ? "Chào buổi sáng" : hour < 17 ? "Chào buổi chiều" : "Chào buổi tối";

  return (
    <div className="space-y-8 text-on-surface">
      {/* ─── 1. Welcome Banner ─── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-surface-container-low to-blue-500/5 border border-primary/20 p-6 sm:p-8 shadow-sm">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-24 w-96 h-96 bg-blue-400/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-semibold text-primary bg-primary/15 border border-primary/20 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Workspace đang hoạt động
              </span>
              <span className="text-xs text-on-surface-variant font-medium">
                {today.toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {greeting}, {user?.fullName?.split(" ").pop() || "Admin"}! 👋
            </h2>

            <p className="text-sm text-on-surface-variant">
              Bạn đang có{" "}
              <strong className="text-on-surface">{stats.active} dự án đang hoạt động</strong>
              {stats.overdue.length > 0 && (
                <>, <strong className="text-rose-500">{stats.overdue.length} dự án quá hạn</strong></>
              )}
              {stats.dueSoon.length > 0 && (
                <> và <strong className="text-amber-500">{stats.dueSoon.length} dự án sắp đến hạn</strong></>
              )}
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
            {onOpenCreateProject && (
              <button
                onClick={onOpenCreateProject}
                className="px-4 py-2.5 bg-primary hover:bg-primary/90 text-on-primary text-xs font-semibold rounded-xl transition-all shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                Tạo dự án mới
              </button>
            )}
            <button
              onClick={() => onNavigate("projects")}
              className="px-4 py-2.5 bg-surface-container-highest/80 hover:bg-surface-container-high border border-outline-variant text-on-surface text-xs font-semibold rounded-xl transition-all hover:-translate-y-0.5 cursor-pointer flex items-center gap-1.5"
            >
              Tất cả dự án
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── 2. Alert Banners ─── */}
      {(stats.overdue.length > 0 || stats.dueSoon.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {stats.overdue.length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[20px]">warning</span>
              </div>
              <div>
                <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">Quá hạn</p>
                <p className="text-sm font-semibold text-rose-800 mt-0.5">
                  {stats.overdue.length} dự án đã vượt quá ngày hoàn thành
                </p>
                <div className="flex flex-col gap-1 mt-2">
                  {stats.overdue.slice(0, 2).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => onSelectProject?.(p)}
                      className="text-xs text-rose-600 hover:text-rose-800 hover:underline text-left cursor-pointer"
                    >
                      • {p.name} — {p.targetDate && new Date(p.targetDate).toLocaleDateString("vi-VN")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {stats.dueSoon.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[20px]">schedule</span>
              </div>
              <div>
                <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Sắp đến hạn</p>
                <p className="text-sm font-semibold text-amber-800 mt-0.5">
                  {stats.dueSoon.length} dự án cần hoàn thành trong tuần này
                </p>
                <div className="flex flex-col gap-1 mt-2">
                  {stats.dueSoon.slice(0, 2).map((p) => {
                    const days = getDaysUntilDue(p.targetDate);
                    return (
                      <button
                        key={p.id}
                        onClick={() => onSelectProject?.(p)}
                        className="text-xs text-amber-600 hover:text-amber-800 hover:underline text-left cursor-pointer"
                      >
                        • {p.name} — {days === 0 ? "Hôm nay" : `còn ${days} ngày`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── 3. KPI Cards ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/80 p-5 space-y-3 hover:border-primary/50 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Tổng dự án</span>
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">folder</span>
            </div>
          </div>
          <div className="text-3xl font-extrabold text-on-surface font-mono">{stats.total}</div>
          <p className="text-[11px] text-on-surface-variant">
            <span className="font-semibold text-primary">{stats.owned}</span> bạn quản trị · <span className="font-semibold">{stats.total - stats.owned}</span> tham gia
          </p>
        </div>

        <div className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/80 p-5 space-y-3 hover:border-emerald-500/50 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Đang hoạt động</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">play_circle</span>
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 font-mono">{stats.active}</div>
          <p className="text-[11px] text-on-surface-variant">
            Tỉ lệ hoạt động:{" "}
            <span className="font-semibold text-emerald-600">
              {stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}%
            </span>
          </p>
        </div>

        <div className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/80 p-5 space-y-3 hover:border-blue-500/50 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">Thành viên</span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">group</span>
            </div>
          </div>
          <div className="text-3xl font-extrabold text-blue-600 font-mono">{stats.totalMembers}</div>
          <p className="text-[11px] text-on-surface-variant">Tổng nhân sự toàn workspace</p>
        </div>

        <div className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/80 p-5 space-y-3 hover:border-rose-500/50 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">Cần chú ý</span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 border border-rose-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[20px]">flag</span>
            </div>
          </div>
          <div className="text-3xl font-extrabold text-rose-600 font-mono">{stats.overdue.length + stats.dueSoon.length}</div>
          <p className="text-[11px] text-on-surface-variant">
            <span className="font-semibold text-rose-500">{stats.overdue.length}</span> quá hạn · <span className="font-semibold text-amber-500">{stats.dueSoon.length}</span> sắp hạn
          </p>
        </div>
      </div>

      {/* ─── 4. Projects Table Overview ─── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">folder_special</span>
              Tổng quan Dự án ({projects.length})
            </h3>
            <p className="text-xs text-on-surface-variant mt-0.5">Theo dõi trạng thái và thời hạn hoàn thành của tất cả các dự án</p>
          </div>
          <button
            onClick={() => onNavigate("projects")}
            className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 cursor-pointer transition-colors"
          >
            Xem tất cả
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-outline-variant/80 p-10 text-center space-y-3 bg-surface-container-lowest">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">folder_open</span>
            </div>
            <div>
              <p className="text-sm font-bold text-on-surface">Chưa có dự án nào</p>
              <p className="text-xs text-on-surface-variant mt-1">Hãy tạo dự án đầu tiên để bắt đầu theo dõi tiến độ</p>
            </div>
            {onOpenCreateProject && (
              <button
                onClick={onOpenCreateProject}
                className="px-4 py-2 bg-primary text-on-primary text-xs font-semibold rounded-xl hover:bg-primary/90 cursor-pointer inline-flex items-center gap-1.5 transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                Tạo dự án đầu tiên
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-outline-variant/80 overflow-hidden bg-surface-container-lowest shadow-2xs">
            <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-surface-container-high/60 border-b border-outline-variant/60 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              <div className="col-span-4">Dự án</div>
              <div className="col-span-2">Trạng thái</div>
              <div className="col-span-2">Vai trò</div>
              <div className="col-span-2">Thành viên</div>
              <div className="col-span-2">Ngày kết thúc</div>
            </div>

            {recentProjects.map((project) => {
              const daysLeft = getDaysUntilDue(project.targetDate);
              const isOverdue = daysLeft !== null && daysLeft < 0 && project.status === "active";
              const isDueSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7 && project.status === "active";

              return (
                <div
                  key={project.id}
                  onClick={() => onSelectProject?.(project)}
                  className="grid grid-cols-12 gap-4 px-4 py-3.5 border-b border-outline-variant/40 last:border-0 hover:bg-surface-container-high/40 transition-colors cursor-pointer group items-center"
                >
                  <div className="col-span-4 flex items-center gap-3 min-w-0">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-extrabold bg-primary/10 text-primary border border-primary/20 flex-shrink-0">
                      {project.key}
                    </span>
                    <span className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors truncate">
                      {project.name}
                    </span>
                  </div>

                  <div className="col-span-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 ${
                      project.status === "active"
                        ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/30"
                        : project.status === "suspended"
                        ? "bg-amber-500/10 text-amber-600 border border-amber-500/30"
                        : "bg-slate-500/10 text-slate-500 border border-slate-500/30"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        project.status === "active" ? "bg-emerald-500 animate-pulse" :
                        project.status === "suspended" ? "bg-amber-500" : "bg-slate-400"
                      }`} />
                      {project.status === "active" ? "Hoạt động" : project.status === "suspended" ? "Tạm dừng" : "Lưu trữ"}
                    </span>
                  </div>

                  <div className="col-span-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      ROLE_BADGE_CLASSES[project.role] || "bg-surface-container text-on-surface-variant border border-outline-variant/60"
                    }`}>
                      {ROLE_LABELS[project.role] || project.role}
                    </span>
                  </div>

                  <div className="col-span-2 flex items-center gap-1.5 text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-[15px]">group</span>
                    <span className="font-semibold text-on-surface">{project.memberCount}</span>
                  </div>

                  <div className="col-span-2">
                    {project.targetDate ? (
                      <span className={`text-xs font-semibold flex items-center gap-1 ${
                        isOverdue ? "text-rose-500" : isDueSoon ? "text-amber-500" : "text-on-surface-variant"
                      }`}>
                        <span className="material-symbols-outlined text-[14px]">
                          {isOverdue ? "warning" : isDueSoon ? "schedule" : "calendar_today"}
                        </span>
                        {isOverdue
                          ? `Quá ${Math.abs(daysLeft!)} ngày`
                          : isDueSoon
                          ? daysLeft === 0 ? "Hôm nay" : `Còn ${daysLeft} ngày`
                          : new Date(project.targetDate).toLocaleDateString("vi-VN", { month: "numeric", day: "numeric", year: "numeric" })}
                      </span>
                    ) : (
                      <span className="text-xs text-on-surface-variant/50">—</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── 5. Quick Access Modules ─── */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">grid_view</span>
          Các phân hệ hệ thống
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div
            onClick={() => onNavigate("projects")}
            className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/80 p-5 space-y-3 hover:border-primary/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[22px]">folder</span>
            </div>
            <div>
              <h4 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors flex items-center justify-between">
                Quản lý Dự án
                <span className="material-symbols-outlined text-[16px] text-primary group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </h4>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Tạo dự án mới, phân công thành viên, mời đồng nghiệp qua email và cấu hình quy trình làm việc tùy chỉnh.
              </p>
            </div>
          </div>

          <div className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/80 p-5 space-y-3 hover:border-emerald-500/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[22px]">directions_run</span>
            </div>
            <div>
              <h4 className="text-sm font-bold text-on-surface flex items-center justify-between">
                Sprint Agile & Kanban
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">Khả dụng</span>
              </h4>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Lên kế hoạch Sprint, gán công việc hàng loạt, theo dõi vận tốc và cập nhật trạng thái bằng Kanban Board.
              </p>
            </div>
          </div>

          <div className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/80 p-5 space-y-3 hover:border-purple-500/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="w-11 h-11 rounded-xl bg-purple-500/10 text-purple-600 border border-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[22px]">new_releases</span>
            </div>
            <div>
              <h4 className="text-sm font-bold text-on-surface flex items-center justify-between">
                Releases & Theo dõi Lỗi
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-600 border border-purple-500/30">Khả dụng</span>
              </h4>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Quản lý phiên bản phát hành sản phẩm, theo dõi Bug, ghi nhận thời gian làm việc và kiểm soát chất lượng.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
