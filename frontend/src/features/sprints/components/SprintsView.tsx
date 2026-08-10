import React, { useEffect, useState, useMemo } from "react";
import type { Project, Sprint, WorkItem, UserStory, WorkflowState } from "../../../types";
import { API_URL } from "../../../lib/api";
import { SprintFormModal } from "./SprintFormModal";
import { SprintDetailModal } from "./SprintDetailModal";

interface SprintsViewProps {
  selectedProject: Project;
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  allTasks: WorkItem[];
  allStories: UserStory[];
  states: WorkflowState[];
  setActiveIssue: (issue: any) => void;
  setShowDetailModal: (show: boolean) => void;
}

export const SprintsView: React.FC<SprintsViewProps> = ({
  selectedProject,
  authorizedFetch,
  allTasks,
  allStories,
  states,
  setActiveIssue,
  setShowDetailModal,
}) => {
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSprint, setEditingSprint] = useState<Sprint | null>(null);
  const [selectedSprintForDetail, setSelectedSprintForDetail] = useState<Sprint | null>(null);

  const fetchSprints = async () => {
    try {
      setLoading(true);
      const res = await authorizedFetch(`${API_URL}/projects/${selectedProject.id}/sprints`);
      if (res.ok) {
        const data = await res.json();
        setSprints(data);
      }
    } catch (err) {
      console.error("Fetch sprints error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSprints();
  }, [selectedProject.id]);

  const handleCreateSprint = async (data: any) => {
    const res = await authorizedFetch(`${API_URL}/projects/${selectedProject.id}/sprints`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Không thể tạo Sprint");
    }
    await fetchSprints();
  };

  const handleUpdateSprint = async (data: any) => {
    if (!editingSprint) return;
    const res = await authorizedFetch(
      `${API_URL}/projects/${selectedProject.id}/sprints/${editingSprint.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }
    );
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Không thể cập nhật Sprint");
    }
    await fetchSprints();
  };

  const handleToggleSprintStatus = async (sprint: Sprint, newStatus: string) => {
    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/sprints/${sprint.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      );
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Không thể thay đổi trạng thái Sprint");
        return;
      }
      await fetchSprints();
    } catch (err) {
      console.error("Toggle sprint status error:", err);
    }
  };

  const handleDeleteSprint = async (sprintId: string) => {
    if (
      !window.confirm(
        "Bạn có chắc chắn muốn xóa Sprint này không? Các công việc liên quan sẽ được gỡ khỏi Sprint mà không bị xóa."
      )
    ) {
      return;
    }
    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/sprints/${sprintId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        await fetchSprints();
      }
    } catch (err) {
      console.error("Delete sprint error:", err);
    }
  };

  const activeSprint = useMemo(() => {
    return sprints.find((s) => s.status === "active");
  }, [sprints]);

  const filteredSprints = useMemo(() => {
    return sprints.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = s.name.toLowerCase().includes(q);
        const goalMatch = s.goal ? s.goal.toLowerCase().includes(q) : false;
        if (!nameMatch && !goalMatch) return false;
      }
      return true;
    });
  }, [sprints, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = sprints.length;
    const active = sprints.filter((s) => s.status === "active").length;
    const future = sprints.filter((s) => s.status === "future").length;
    const completed = sprints.filter((s) => s.status === "completed").length;
    return { total, active, future, completed };
  }, [sprints]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Đang chạy (Active)
          </span>
        );
      case "completed":
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-500/10 border border-slate-500/30">
            Đã xong (Completed)
          </span>
        );
      case "future":
      default:
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-500/10 border border-blue-500/30">
            Dự kiến (Future)
          </span>
        );
    }
  };

  return (
    <div className="w-full space-y-6 text-on-surface">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-outline-variant/40">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-on-surface tracking-tight flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">directions_run</span>
              Sprint Management
            </h1>
            <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-surface-container-high text-on-surface-variant border border-outline-variant">
              {stats.total} Sprints
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Quản lý các chu kỳ làm việc (Sprint), theo dõi tốc độ hoàn thành và phân bổ mục tiêu dự án <strong className="text-on-surface font-semibold">{selectedProject.name}</strong>
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer flex items-center gap-2 shadow-2xs self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          <span>Tạo Sprint mới</span>
        </button>
      </div>

      {/* 2. Active Sprint Banner (If any) */}
      {activeSprint && (
        <div className="bg-primary/5 border border-primary/30 p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                {getStatusBadge(activeSprint.status)}
                <span className="text-xs font-mono text-primary font-bold">SPRINT ĐANG CHẠY</span>
              </div>
              <h2 className="text-lg font-bold text-on-surface mt-1.5 flex items-center gap-2">
                {activeSprint.name}
              </h2>
              {activeSprint.goal && (
                <p className="text-xs text-on-surface-variant mt-1 max-w-2xl leading-relaxed">
                  🎯 <strong>Mục tiêu:</strong> {activeSprint.goal}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedSprintForDetail(activeSprint)}
                className="px-3 py-1.5 bg-surface-container-high border border-outline-variant hover:bg-surface-container text-xs font-semibold text-on-surface transition-colors cursor-pointer flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">format_list_bulleted</span>
                <span>Quản lý công việc</span>
              </button>
              <button
                onClick={() => handleToggleSprintStatus(activeSprint, "completed")}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>Đóng Sprint này</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-primary/10">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-on-surface-variant">Tiến độ hoàn thành Sprint</span>
              <span className="text-primary font-bold">{activeSprint.progress || 0}%</span>
            </div>
            <div className="w-full h-2.5 bg-surface-container-high overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${activeSprint.progress || 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-on-surface-variant/80">
              <span>Đã xong {activeSprint.completedIssues || 0} / {activeSprint.totalIssues || 0} công việc</span>
              <span>{activeSprint.taskCount || 0} tasks • {activeSprint.bugCount || 0} bugs</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Stats Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Tổng số Sprint
            </p>
            <p className="text-xl font-bold text-on-surface mt-0.5">{stats.total}</p>
          </div>
          <div className="w-8 h-8 bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
            <span className="material-symbols-outlined text-[18px]">directions_run</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Đang chạy (Active)
            </p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5">{stats.active}</p>
          </div>
          <div className="w-8 h-8 bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
            <span className="material-symbols-outlined text-[18px]">play_arrow</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              Dự kiến (Future)
            </p>
            <p className="text-xl font-bold text-blue-600 mt-0.5">{stats.future}</p>
          </div>
          <div className="w-8 h-8 bg-blue-500/10 text-blue-600 flex items-center justify-center border border-blue-500/20">
            <span className="material-symbols-outlined text-[18px]">schedule</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Đã xong (Completed)
            </p>
            <p className="text-xl font-bold text-slate-500 mt-0.5">{stats.completed}</p>
          </div>
          <div className="w-8 h-8 bg-slate-500/10 text-slate-500 flex items-center justify-center border border-slate-500/20">
            <span className="material-symbols-outlined text-[18px]">task_alt</span>
          </div>
        </div>
      </div>

      {/* 4. Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          <div className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm Sprint hoặc mục tiêu..."
              className="w-full bg-surface border border-outline-variant py-1.5 pl-8 pr-3 text-xs text-on-surface focus:border-primary outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface border border-outline-variant py-1.5 px-2.5 text-xs text-on-surface focus:border-primary outline-none cursor-pointer"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="active">Đang chạy</option>
            <option value="future">Dự kiến</option>
            <option value="completed">Đã xong</option>
          </select>
        </div>
      </div>

      {/* 5. Sprint Cards Grid */}
      {loading ? (
        <div className="py-16 text-center space-y-2 border border-outline-variant">
          <span className="w-6 h-6 border-2 border-outline-variant border-t-primary animate-spin inline-block" />
          <p className="text-xs text-on-surface-variant">Đang tải danh sách Sprints...</p>
        </div>
      ) : filteredSprints.length === 0 ? (
        <div className="py-16 border border-dashed border-outline-variant text-center space-y-2">
          <span className="material-symbols-outlined text-3xl text-on-surface-variant opacity-60">
            directions_run
          </span>
          <p className="text-xs font-semibold text-on-surface">Chưa có Sprint nào</p>
          <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
            Nhấn "Tạo Sprint mới" để bắt đầu chia nhỏ kế hoạch phát triển theo từng chu kỳ.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSprints.map((sprint) => {
            const startDateStr = sprint.startDate ? sprint.startDate.split("T")[0] : null;
            const endDateStr = sprint.endDate ? sprint.endDate.split("T")[0] : null;

            return (
              <div
                key={sprint.id}
                className={`bg-surface-container-lowest border p-5 flex flex-col justify-between space-y-4 hover:border-primary/50 transition-colors group ${
                  sprint.status === "active" ? "border-primary/40 ring-1 ring-primary/20" : "border-outline-variant/70"
                }`}
              >
                <div className="space-y-3">
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {getStatusBadge(sprint.status)}
                      <h3 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors mt-2">
                        {sprint.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingSprint(sprint)}
                        className="p-1 text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
                        title="Sửa Sprint"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteSprint(sprint.id)}
                        className="p-1 text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors cursor-pointer"
                        title="Xóa Sprint"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>

                  {sprint.goal && (
                    <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                      🎯 {sprint.goal}
                    </p>
                  )}

                  {/* Dates */}
                  <div className="text-[11px] text-on-surface-variant space-y-0.5 pt-1">
                    {startDateStr && (
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[13px]">calendar_today</span>
                        <span>Bắt đầu: {startDateStr}</span>
                      </div>
                    )}
                    {endDateStr && (
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[13px]">event_available</span>
                        <span>Kết thúc: {endDateStr}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress & Actions */}
                <div className="pt-3 border-t border-outline-variant/40 space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-on-surface-variant">Tiến độ</span>
                      <span className="text-primary font-bold">{sprint.progress || 0}%</span>
                    </div>
                    <div className="w-full h-2 bg-surface-container-high overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${sprint.progress || 0}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10.5px] text-on-surface-variant/80 pt-0.5">
                      <span>{sprint.completedIssues || 0} / {sprint.totalIssues || 0} việc hoàn thành</span>
                      <span>{sprint.taskCount || 0} tasks • {sprint.bugCount || 0} bugs</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedSprintForDetail(sprint)}
                      className="flex-1 py-1.5 bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface text-xs font-semibold border border-outline-variant/60 transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Xem & gán task</span>
                      <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </button>

                    {sprint.status === "future" && (
                      <button
                        onClick={() => handleToggleSprintStatus(sprint, "active")}
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                        title="Bắt đầu Sprint này"
                      >
                        <span className="material-symbols-outlined text-[15px]">play_arrow</span>
                        <span>Bắt đầu</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form Modal (Create / Edit) */}
      <SprintFormModal
        isOpen={showCreateModal || !!editingSprint}
        onClose={() => {
          setShowCreateModal(false);
          setEditingSprint(null);
        }}
        initialData={editingSprint}
        onSubmit={editingSprint ? handleUpdateSprint : handleCreateSprint}
      />

      {/* Detail Modal */}
      <SprintDetailModal
        isOpen={!!selectedSprintForDetail}
        onClose={() => setSelectedSprintForDetail(null)}
        sprint={selectedSprintForDetail}
        projectId={selectedProject.id}
        authorizedFetch={authorizedFetch}
        allTasks={allTasks}
        allStories={allStories}
        states={states}
        onRefresh={fetchSprints}
        setActiveIssue={setActiveIssue}
        setShowDetailModal={setShowDetailModal}
      />
    </div>
  );
};
