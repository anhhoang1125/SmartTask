import React, { useEffect, useState, useMemo } from "react";
import type { Sprint, WorkItem, UserStory, WorkflowState } from "../../../types";
import { API_URL } from "../../../lib/api";

interface SprintDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  sprint: Sprint | null;
  projectId: string;
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  allTasks: WorkItem[];
  allStories: UserStory[];
  states: WorkflowState[];
  onRefresh: () => void;
  setActiveIssue: (issue: any) => void;
  setShowDetailModal: (show: boolean) => void;
}

export const SprintDetailModal: React.FC<SprintDetailModalProps> = ({
  isOpen,
  onClose,
  sprint,
  projectId,
  authorizedFetch,
  allTasks,
  states,
  onRefresh,
  setActiveIssue,
  setShowDetailModal,
}) => {
  const [detailData, setDetailData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"assigned" | "unassigned">("assigned");

  // Filters for pool
  const [poolSearch, setPoolSearch] = useState("");
  const [poolTypeFilter, setPoolTypeFilter] = useState<"all" | "task" | "bug">("all");

  // Selection states
  const [selectedPoolIds, setSelectedPoolIds] = useState<string[]>([]);
  const [selectedAssignedIds, setSelectedAssignedIds] = useState<string[]>([]);
  const [batchActionLoading, setBatchActionLoading] = useState(false);

  const fetchSprintDetails = async () => {
    if (!sprint) return;
    try {
      setLoading(true);
      const res = await authorizedFetch(`${API_URL}/projects/${projectId}/sprints/${sprint.id}`);
      if (res.ok) {
        const data = await res.json();
        setDetailData(data);
      }
    } catch (err) {
      console.error("Fetch sprint detail error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && sprint) {
      fetchSprintDetails();
      setActiveTab("assigned");
      setSelectedPoolIds([]);
      setSelectedAssignedIds([]);
      setPoolSearch("");
      setPoolTypeFilter("all");
    } else {
      setDetailData(null);
    }
  }, [isOpen, sprint]);

  const unassignedPool = useMemo(() => {
    return allTasks.filter((t) => {
      if (t.sprintId === sprint?.id) return false;
      if (poolTypeFilter !== "all" && t.type !== poolTypeFilter) return false;
      if (poolSearch.trim()) {
        const q = poolSearch.toLowerCase().trim();
        const key = (t.taskKey || (t as any).bugKey || "").toLowerCase();
        const title = t.title.toLowerCase();
        if (!key.includes(q) && !title.includes(q)) return false;
      }
      return true;
    });
  }, [allTasks, sprint, poolTypeFilter, poolSearch]);

  const issuesList = detailData?.issues || [];

  const handleBatchAssign = async () => {
    if (selectedPoolIds.length === 0 || !sprint) return;
    try {
      setBatchActionLoading(true);
      const tasksToAssign = unassignedPool.filter((t) => selectedPoolIds.includes(t.id));
      const taskIds = tasksToAssign.filter((t) => t.type === "task").map((t) => t.id);
      const bugIds = tasksToAssign.filter((t) => t.type === "bug").map((t) => t.id);

      if (taskIds.length > 0) {
        await authorizedFetch(`${API_URL}/projects/${projectId}/sprints/${sprint.id}/issues`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ issueIds: taskIds, issueType: "task", action: "assign" }),
        });
      }

      if (bugIds.length > 0) {
        await authorizedFetch(`${API_URL}/projects/${projectId}/sprints/${sprint.id}/issues`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ issueIds: bugIds, issueType: "bug", action: "assign" }),
        });
      }

      setSelectedPoolIds([]);
      await fetchSprintDetails();
      onRefresh();
    } catch (err) {
      console.error("Batch assign to sprint error:", err);
    } finally {
      setBatchActionLoading(false);
    }
  };

  const handleBatchUnassign = async () => {
    if (selectedAssignedIds.length === 0 || !sprint) return;
    try {
      setBatchActionLoading(true);
      const tasksToUnassign = issuesList.filter((item: any) => selectedAssignedIds.includes(item.id));
      const taskIds = tasksToUnassign.filter((t: any) => (t.issueCategory || t.type) !== "bug").map((t: any) => t.id);
      const bugIds = tasksToUnassign.filter((t: any) => (t.issueCategory || t.type) === "bug").map((t: any) => t.id);

      if (taskIds.length > 0) {
        await authorizedFetch(`${API_URL}/projects/${projectId}/sprints/${sprint.id}/issues`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ issueIds: taskIds, issueType: "task", action: "unassign" }),
        });
      }

      if (bugIds.length > 0) {
        await authorizedFetch(`${API_URL}/projects/${projectId}/sprints/${sprint.id}/issues`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ issueIds: bugIds, issueType: "bug", action: "unassign" }),
        });
      }

      setSelectedAssignedIds([]);
      await fetchSprintDetails();
      onRefresh();
    } catch (err) {
      console.error("Batch unassign from sprint error:", err);
    } finally {
      setBatchActionLoading(false);
    }
  };

  const toggleSelectPoolId = (id: string) => {
    setSelectedPoolIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAllPool = () => {
    if (selectedPoolIds.length === unassignedPool.length) {
      setSelectedPoolIds([]);
    } else {
      setSelectedPoolIds(unassignedPool.map((t) => t.id));
    }
  };

  const toggleSelectAssignedId = (id: string) => {
    setSelectedAssignedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  if (!isOpen || !sprint) return null;

  const currentSprint = detailData || sprint;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-surface-container-lowest border border-outline-variant w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-high/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-mono font-bold text-xs">
              <span className="material-symbols-outlined text-[20px]">directions_run</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
                {currentSprint.name}
              </h2>
              <div className="flex items-center gap-3 text-xs text-on-surface-variant mt-0.5">
                <span>Trạng thái: <strong className="uppercase text-primary">{currentSprint.status}</strong></span>
                {currentSprint.startDate && (
                  <span>Bắt đầu: {currentSprint.startDate.split("T")[0]}</span>
                )}
                {currentSprint.endDate && (
                  <span>Kết thúc: {currentSprint.endDate.split("T")[0]}</span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto space-y-5">
          {/* Progress Summary */}
          <div className="bg-surface-container-low border border-outline-variant p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-on-surface">
              <span>Tiến độ Sprint</span>
              <span className="text-primary">{currentSprint.progress || 0}% Hoàn thành</span>
            </div>
            <div className="w-full h-2.5 bg-surface-container-high overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${currentSprint.progress || 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-on-surface-variant pt-1">
              <span>Đã xong: <strong>{currentSprint.completedIssues || 0}</strong> / <strong>{currentSprint.totalIssues || 0}</strong> công việc</span>
              <div className="flex items-center gap-4">
                <span>Task: <strong>{currentSprint.taskCount || 0}</strong></span>
                <span>Bug: <strong>{currentSprint.bugCount || 0}</strong></span>
              </div>
            </div>
          </div>

          {currentSprint.goal && (
            <div className="bg-surface border border-outline-variant/60 p-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">Mục tiêu Sprint (Goal)</h4>
              <p className="text-xs text-on-surface leading-relaxed">{currentSprint.goal}</p>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex items-center justify-between border-b border-outline-variant/60">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab("assigned")}
                className={`px-4 py-2 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
                  activeTab === "assigned"
                    ? "border-primary text-primary bg-primary/5"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">task_alt</span>
                <span>Công việc thuộc Sprint ({issuesList.length})</span>
              </button>

              <button
                onClick={() => setActiveTab("unassigned")}
                className={`px-4 py-2 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
                  activeTab === "unassigned"
                    ? "border-primary text-primary bg-primary/5"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                <span>Kho công việc khả dụng ({unassignedPool.length})</span>
              </button>
            </div>
          </div>

          {/* TAB 1: Assigned */}
          {activeTab === "assigned" && (
            <div className="space-y-3">
              {selectedAssignedIds.length > 0 && (
                <div className="p-2.5 bg-error-container/10 border border-error/30 flex items-center justify-between">
                  <span className="text-xs text-on-surface font-semibold">
                    Đã chọn <strong className="text-error">{selectedAssignedIds.length}</strong> công việc
                  </span>
                  <button
                    onClick={handleBatchUnassign}
                    disabled={batchActionLoading}
                    className="px-3 py-1 bg-error text-on-error text-xs font-semibold hover:bg-error/90 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[15px]">do_not_disturb_on</span>
                    <span>Gỡ {selectedAssignedIds.length} việc khỏi Sprint</span>
                  </button>
                </div>
              )}

              {loading ? (
                <div className="py-8 text-center text-xs text-on-surface-variant">Đang tải dữ liệu...</div>
              ) : issuesList.length === 0 ? (
                <div className="py-12 border border-dashed border-outline-variant text-center space-y-2">
                  <span className="material-symbols-outlined text-3xl text-on-surface-variant opacity-60">
                    directions_run
                  </span>
                  <p className="text-xs font-semibold text-on-surface">Chưa có công việc nào trong Sprint này</p>
                  <button
                    onClick={() => setActiveTab("unassigned")}
                    className="px-3 py-1.5 bg-primary/10 text-primary border border-primary/30 text-xs font-semibold hover:bg-primary/20 transition-colors cursor-pointer inline-flex items-center gap-1 mt-1"
                  >
                    <span>Mở kho công việc để gán ngay</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </button>
                </div>
              ) : (
                <div className="border border-outline-variant overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-surface-container-high/60 border-b border-outline-variant text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                        <th className="py-2.5 px-3 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={selectedAssignedIds.length > 0 && selectedAssignedIds.length === issuesList.length}
                            onChange={() => {
                              if (selectedAssignedIds.length === issuesList.length) {
                                setSelectedAssignedIds([]);
                              } else {
                                setSelectedAssignedIds(issuesList.map((i: any) => i.id));
                              }
                            }}
                            className="cursor-pointer"
                          />
                        </th>
                        <th className="py-2.5 px-3">Mã</th>
                        <th className="py-2.5 px-3">Loại</th>
                        <th className="py-2.5 px-3">Tiêu đề</th>
                        <th className="py-2.5 px-3">Trạng thái</th>
                        <th className="py-2.5 px-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/30">
                      {issuesList.map((item: any) => {
                        const itemKey = item.taskKey || item.bugKey || item.storyKey || item.epicKey || item.id.slice(0, 8);
                        const stateObj = states.find((s) => s.id === item.statusId) || item.status;
                        const isChecked = selectedAssignedIds.includes(item.id);

                        return (
                          <tr
                            key={item.id}
                            className={`hover:bg-surface-container-high/40 transition-colors cursor-pointer ${
                              isChecked ? "bg-primary/5" : ""
                            }`}
                            onClick={() => toggleSelectAssignedId(item.id)}
                          >
                            <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleSelectAssignedId(item.id)}
                                className="cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 px-3 font-mono font-semibold text-primary">{itemKey}</td>
                            <td className="py-2.5 px-3">
                              <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 border border-outline-variant/60 bg-surface-container">
                                {item.issueCategory || item.type || "task"}
                              </span>
                            </td>
                            <td
                              className="py-2.5 px-3 font-medium text-on-surface hover:underline"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveIssue(item);
                                setShowDetailModal(true);
                              }}
                            >
                              {item.title}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className="px-2 py-0.5 text-[10px] font-semibold border"
                                style={{
                                  backgroundColor: stateObj?.color ? `${stateObj.color}15` : "#3b82f615",
                                  color: stateObj?.color || "#2563eb",
                                  borderColor: stateObj?.color ? `${stateObj.color}30` : "#3b82f630",
                                }}
                              >
                                {stateObj?.name || "Open"}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={async () => {
                                  setSelectedAssignedIds([item.id]);
                                  await handleBatchUnassign();
                                }}
                                className="px-2 py-1 text-[11px] text-error hover:bg-error-container/20 transition-colors border border-error/20 cursor-pointer"
                              >
                                Gỡ
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Unassigned Pool */}
          {activeTab === "unassigned" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low border border-outline-variant p-3">
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  <div className="relative flex-1">
                    <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">
                      search
                    </span>
                    <input
                      type="text"
                      value={poolSearch}
                      onChange={(e) => setPoolSearch(e.target.value)}
                      placeholder="Lọc theo mã hoặc tên công việc..."
                      className="w-full bg-surface border border-outline-variant py-1.5 pl-8 pr-3 text-xs text-on-surface focus:border-primary outline-none"
                    />
                  </div>

                  <select
                    value={poolTypeFilter}
                    onChange={(e) => setPoolTypeFilter(e.target.value as any)}
                    className="bg-surface border border-outline-variant py-1.5 px-2.5 text-xs text-on-surface focus:border-primary outline-none cursor-pointer"
                  >
                    <option value="all">Loại: Tất cả</option>
                    <option value="task">Task</option>
                    <option value="bug">Bug</option>
                  </select>
                </div>

                <button
                  onClick={handleBatchAssign}
                  disabled={selectedPoolIds.length === 0 || batchActionLoading}
                  className="px-4 py-1.5 bg-primary text-on-primary text-xs font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">add_task</span>
                  <span>Gán {selectedPoolIds.length > 0 ? `${selectedPoolIds.length} việc đã chọn` : "vào Sprint"}</span>
                </button>
              </div>

              {unassignedPool.length === 0 ? (
                <div className="py-12 border border-dashed border-outline-variant text-center space-y-1">
                  <p className="text-xs font-semibold text-on-surface">Không có công việc nào khả dụng</p>
                  <p className="text-xs text-on-surface-variant">Tất cả công việc đã được gán vào Sprint này hoặc không khớp với bộ lọc.</p>
                </div>
              ) : (
                <div className="border border-outline-variant overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-surface-container-high/60 border-b border-outline-variant text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                        <th className="py-2.5 px-3 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={selectedPoolIds.length > 0 && selectedPoolIds.length === unassignedPool.length}
                            onChange={toggleSelectAllPool}
                            className="cursor-pointer"
                          />
                        </th>
                        <th className="py-2.5 px-3">Mã</th>
                        <th className="py-2.5 px-3">Loại</th>
                        <th className="py-2.5 px-3">Tiêu đề công việc</th>
                        <th className="py-2.5 px-3">Trạng thái</th>
                        <th className="py-2.5 px-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/30">
                      {unassignedPool.map((item) => {
                        const itemKey = item.taskKey || (item as any).bugKey || item.id.slice(0, 8);
                        const stateObj = states.find((s) => s.id === item.statusId) || item.status;
                        const isChecked = selectedPoolIds.includes(item.id);

                        return (
                          <tr
                            key={item.id}
                            className={`hover:bg-surface-container-high/40 transition-colors cursor-pointer ${
                              isChecked ? "bg-primary/5" : ""
                            }`}
                            onClick={() => toggleSelectPoolId(item.id)}
                          >
                            <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleSelectPoolId(item.id)}
                                className="cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 px-3 font-mono font-semibold text-primary">{itemKey}</td>
                            <td className="py-2.5 px-3">
                              <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 border border-outline-variant/60 bg-surface-container">
                                {item.type}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-medium text-on-surface">{item.title}</td>
                            <td className="py-2.5 px-3">
                              <span
                                className="px-2 py-0.5 text-[10px] font-semibold border"
                                style={{
                                  backgroundColor: stateObj?.color ? `${stateObj.color}15` : "#3b82f615",
                                  color: stateObj?.color || "#2563eb",
                                  borderColor: stateObj?.color ? `${stateObj.color}30` : "#3b82f630",
                                }}
                              >
                                {stateObj?.name || "Open"}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={async () => {
                                  setSelectedPoolIds([item.id]);
                                  await handleBatchAssign();
                                }}
                                className="px-2 py-1 text-[11px] bg-primary/10 hover:bg-primary text-primary hover:text-on-primary transition-colors border border-primary/30 cursor-pointer font-semibold"
                              >
                                Gán ngay
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
