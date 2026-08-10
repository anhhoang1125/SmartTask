import React, { useEffect, useState, useMemo } from "react";
import type { Project, Release, WorkItem, UserStory, WorkflowState } from "../../../types";
import { API_URL } from "../../../lib/api";
import { ReleaseFormModal } from "./ReleaseFormModal";
import { ReleaseDetailModal } from "./ReleaseDetailModal";

interface ReleasesViewProps {
  selectedProject: Project;
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  allTasks: WorkItem[];
  allStories: UserStory[];
  states: WorkflowState[];
  setActiveIssue: (issue: any) => void;
  setShowDetailModal: (show: boolean) => void;
}

export const ReleasesView: React.FC<ReleasesViewProps> = ({
  selectedProject,
  authorizedFetch,
  allTasks,
  allStories,
  states,
  setActiveIssue,
  setShowDetailModal,
}) => {
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRelease, setEditingRelease] = useState<Release | null>(null);
  const [selectedReleaseForDetail, setSelectedReleaseForDetail] = useState<Release | null>(null);

  const fetchReleases = async () => {
    try {
      setLoading(true);
      const res = await authorizedFetch(`${API_URL}/projects/${selectedProject.id}/releases`);
      if (res.ok) {
        const data = await res.json();
        setReleases(data);
      }
    } catch (err) {
      console.error("Fetch releases error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReleases();
  }, [selectedProject.id]);

  const handleCreateRelease = async (data: any) => {
    const res = await authorizedFetch(`${API_URL}/projects/${selectedProject.id}/releases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Không thể tạo Release");
    }
    await fetchReleases();
  };

  const handleUpdateRelease = async (data: any) => {
    if (!editingRelease) return;
    const res = await authorizedFetch(
      `${API_URL}/projects/${selectedProject.id}/releases/${editingRelease.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }
    );
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Không thể cập nhật Release");
    }
    await fetchReleases();
  };

  const handleDeleteRelease = async (releaseId: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa Release này không? Các công việc liên quan sẽ chỉ gỡ khỏi Release mà không bị xóa.")) {
      return;
    }
    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/releases/${releaseId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        await fetchReleases();
      }
    } catch (err) {
      console.error("Delete release error:", err);
    }
  };

  const filteredReleases = useMemo(() => {
    return releases.filter((rel) => {
      if (statusFilter !== "all" && rel.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = rel.name.toLowerCase().includes(q);
        const verMatch = rel.version ? rel.version.toLowerCase().includes(q) : false;
        if (!nameMatch && !verMatch) return false;
      }
      return true;
    });
  }, [releases, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = releases.length;
    const unreleased = releases.filter((r) => r.status === "unreleased").length;
    const released = releases.filter((r) => r.status === "released").length;
    const archived = releases.filter((r) => r.status === "archived").length;
    return { total, unreleased, released, archived };
  }, [releases]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "released":
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-500/10 border border-emerald-500/30">
            Đã phát hành
          </span>
        );
      case "archived":
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-500/10 border border-slate-500/30">
            Đã lưu trữ
          </span>
        );
      case "unreleased":
      default:
        return (
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-500/10 border border-blue-500/30">
            Chưa phát hành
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
              <span className="material-symbols-outlined text-primary text-[22px]">new_releases</span>
              Release Management
            </h1>
            <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-surface-container-high text-on-surface-variant border border-outline-variant">
              {stats.total} đợt phát hành
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Quản lý danh sách đợt phát hành, theo dõi phần trăm hoàn thành và đóng gói các tính năng cho dự án <strong className="text-on-surface font-semibold">{selectedProject.name}</strong>
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer flex items-center gap-2 shadow-2xs self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          <span>Tạo Release mới</span>
        </button>
      </div>

      {/* 2. Stats Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Tổng số Release
            </p>
            <p className="text-xl font-bold text-on-surface mt-0.5">{stats.total}</p>
          </div>
          <div className="w-8 h-8 bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
            <span className="material-symbols-outlined text-[18px]">inventory_2</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              Chưa phát hành
            </p>
            <p className="text-xl font-bold text-blue-600 mt-0.5">{stats.unreleased}</p>
          </div>
          <div className="w-8 h-8 bg-blue-500/10 text-blue-600 flex items-center justify-center border border-blue-500/20">
            <span className="material-symbols-outlined text-[18px]">build</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Đã phát hành
            </p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5">{stats.released}</p>
          </div>
          <div className="w-8 h-8 bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
            <span className="material-symbols-outlined text-[18px]">verified</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/60 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Đã lưu trữ
            </p>
            <p className="text-xl font-bold text-slate-500 mt-0.5">{stats.archived}</p>
          </div>
          <div className="w-8 h-8 bg-slate-500/10 text-slate-500 flex items-center justify-center border border-slate-500/20">
            <span className="material-symbols-outlined text-[18px]">archive</span>
          </div>
        </div>
      </div>

      {/* 3. Toolbar Filters */}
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
              placeholder="Tìm kiếm Release hoặc phiên bản..."
              className="w-full bg-surface border border-outline-variant py-1.5 pl-8 pr-3 text-xs text-on-surface focus:border-primary outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface border border-outline-variant py-1.5 px-2.5 text-xs text-on-surface focus:border-primary outline-none cursor-pointer"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="unreleased">Chưa phát hành</option>
            <option value="released">Đã phát hành</option>
            <option value="archived">Đã lưu trữ</option>
          </select>
        </div>
      </div>

      {/* 4. Release Cards Grid */}
      {loading ? (
        <div className="py-16 text-center space-y-2 border border-outline-variant">
          <span className="w-6 h-6 border-2 border-outline-variant border-t-primary animate-spin inline-block" />
          <p className="text-xs text-on-surface-variant">Đang tải các đợt phát hành...</p>
        </div>
      ) : filteredReleases.length === 0 ? (
        <div className="py-16 border border-dashed border-outline-variant text-center space-y-2">
          <span className="material-symbols-outlined text-3xl text-on-surface-variant opacity-60">
            auto_awesome_motion
          </span>
          <p className="text-xs font-semibold text-on-surface">Chưa có Release nào</p>
          <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
            Nhấn "Tạo Release mới" để quản lý lộ trình phát hành phần mềm của bạn.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReleases.map((rel) => {
            const startDateStr = rel.startDate ? rel.startDate.split("T")[0] : null;
            const releaseDateStr = rel.releaseDate ? rel.releaseDate.split("T")[0] : null;

            return (
              <div
                key={rel.id}
                className="bg-surface-container-lowest border border-outline-variant/70 p-5 flex flex-col justify-between space-y-4 hover:border-primary/50 transition-colors group"
              >
                <div className="space-y-3">
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        {rel.version && (
                          <span className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-primary/10 text-primary border border-primary/20">
                            {rel.version}
                          </span>
                        )}
                        {getStatusBadge(rel.status)}
                      </div>
                      <h3 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors mt-1.5">
                        {rel.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingRelease(rel)}
                        className="p-1 text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
                        title="Sửa Release"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteRelease(rel.id)}
                        className="p-1 text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors cursor-pointer"
                        title="Xóa Release"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>

                  {rel.description && (
                    <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                      {rel.description}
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
                    {releaseDateStr && (
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[13px]">flag</span>
                        <span>Dự kiến: {releaseDateStr}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Progress & Action */}
                <div className="pt-3 border-t border-outline-variant/40 space-y-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-on-surface-variant">Tiến độ hoàn thành</span>
                      <span className="text-primary font-bold">{rel.progress || 0}%</span>
                    </div>
                    <div className="w-full h-2 bg-surface-container-high overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${rel.progress || 0}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10.5px] text-on-surface-variant/80 pt-0.5">
                      <span>{rel.completedIssues || 0} / {rel.totalIssues || 0} issues xong</span>
                      <span>{rel.taskCount || 0} tasks • {rel.bugCount || 0} bugs</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedReleaseForDetail(rel)}
                    className="w-full py-1.5 bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface text-xs font-semibold border border-outline-variant/60 transition-colors cursor-pointer flex items-center justify-center gap-1"
                  >
                    <span>Xem chi tiết & gán task</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form Modal (Create / Edit) */}
      <ReleaseFormModal
        isOpen={showCreateModal || !!editingRelease}
        onClose={() => {
          setShowCreateModal(false);
          setEditingRelease(null);
        }}
        initialData={editingRelease}
        onSubmit={editingRelease ? handleUpdateRelease : handleCreateRelease}
      />

      {/* Detail Modal */}
      <ReleaseDetailModal
        isOpen={!!selectedReleaseForDetail}
        onClose={() => setSelectedReleaseForDetail(null)}
        release={selectedReleaseForDetail}
        projectId={selectedProject.id}
        authorizedFetch={authorizedFetch}
        allTasks={allTasks}
        allStories={allStories}
        states={states}
        onRefresh={fetchReleases}
        setActiveIssue={setActiveIssue}
        setShowDetailModal={setShowDetailModal}
      />
    </div>
  );
};
