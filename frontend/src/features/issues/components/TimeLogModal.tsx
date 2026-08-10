import React, { useEffect, useState } from "react";
import { API_URL } from "../../../lib/api";

interface TimeLog {
  id: string;
  hours: number;
  loggedDate: string;
  description: string | null;
  user: {
    fullName: string;
    email: string;
    avatarUrl?: string;
  };
}

interface TimeLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  issueId: string;
  issueType: "task" | "bug";
  issueTitle: string;
  issueKey: string;
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  showToast: (
    message: string,
    options?: { title?: string; variant?: "error" | "success" | "info" }
  ) => void;
  onTimeLogged?: () => void;
}

export const TimeLogModal: React.FC<TimeLogModalProps> = ({
  isOpen,
  onClose,
  projectId,
  issueId,
  issueType,
  issueTitle,
  issueKey,
  authorizedFetch,
  showToast,
  onTimeLogged,
}) => {
  const [hours, setHours] = useState<string>("1");
  const [loggedDate, setLoggedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [description, setDescription] = useState<string>("");
  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const queryParam = issueType === "task" ? `taskId=${issueId}` : `bugId=${issueId}`;
      const res = await authorizedFetch(`${API_URL}/time-logs?projectId=${projectId}&${queryParam}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (err) {
      console.error("Failed to fetch time logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && issueId) {
      void fetchLogs();
    }
  }, [isOpen, issueId]);

  if (!isOpen) return null;

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const numHours = parseFloat(hours);
    if (isNaN(numHours) || numHours <= 0 || numHours > 24) {
      showToast("Số giờ ghi nhận phải từ 0.1 đến 24 giờ.", { variant: "error" });
      return;
    }

    setSubmitting(true);
    try {
      const body: any = {
        projectId,
        hours: numHours,
        loggedDate,
        description,
      };
      if (issueType === "task") body.taskId = issueId;
      else body.bugId = issueId;

      const res = await authorizedFetch(`${API_URL}/time-logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Không thể ghi nhận thời gian làm việc.");
      }

      showToast("Đã ghi nhận thời gian làm việc thành công!", { variant: "success" });
      setDescription("");
      setHours("1");
      void fetchLogs();
      if (onTimeLogged) onTimeLogged();
    } catch (err: any) {
      showToast(err.message, { variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    try {
      const res = await authorizedFetch(`${API_URL}/time-logs/${logId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Không thể xóa nhật ký thời gian.");
      }
      showToast("Đã xóa nhật ký thời gian.", { variant: "success" });
      void fetchLogs();
      if (onTimeLogged) onTimeLogged();
    } catch (err: any) {
      showToast(err.message, { variant: "error" });
    }
  };

  const totalLogged = logs.reduce((acc, curr) => acc + Number(curr.hours), 0);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
      <div className="bg-white border border-outline-variant rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-lowest">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-2xl">
              schedule
            </span>
            <div>
              <h3 className="font-bold text-base text-on-surface">
                Ghi nhận thời gian làm việc (Log Time)
              </h3>
              <p className="text-xs text-on-surface-variant">
                {issueKey}: {issueTitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center cursor-pointer transition-colors"
          >
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Form */}
          <form onSubmit={handleCreateLog} className="bg-surface-container-low border border-outline-variant p-4 rounded-xl space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Thêm nhật ký thời gian mới
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Số giờ đã làm (Hours) *
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="0.25"
                  max="24"
                  required
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-1.5 text-xs text-on-surface focus:border-primary outline-none"
                  placeholder="Ví dụ: 2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Ngày làm việc *
                </label>
                <input
                  type="date"
                  required
                  value={loggedDate}
                  onChange={(e) => setLoggedDate(e.target.value)}
                  className="w-full bg-white border border-outline-variant rounded-lg px-3 py-1.5 text-xs text-on-surface focus:border-primary outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Mô tả công việc đã làm
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Chi tiết công việc đã thực hiện..."
                  className="w-full bg-white border border-outline-variant rounded-lg p-2.5 text-xs text-on-surface focus:border-primary outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                {submitting && (
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                )}
                <span className="material-symbols-outlined text-[16px]">add_task</span>
                <span>Lưu thời gian</span>
              </button>
            </div>
          </form>

          {/* History List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Lịch sử log time ({logs.length})
              </h4>
              <span className="text-xs font-bold text-primary">
                Tổng cộng: {totalLogged} giờ
              </span>
            </div>

            {loading ? (
              <div className="py-6 text-center text-xs text-on-surface-variant">
                Đang tải nhật ký...
              </div>
            ) : logs.length === 0 ? (
              <div className="py-8 text-center text-xs text-on-surface-variant border border-dashed border-outline-variant rounded-xl">
                Chưa có thời gian nào được ghi nhận cho issue này.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-3 bg-surface-container-lowest border border-outline-variant/70 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                        {log.user.fullName?.charAt(0) || "U"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-on-surface">
                            {log.user.fullName}
                          </span>
                          <span className="text-on-surface-variant text-[11px]">
                            {new Date(log.loggedDate).toLocaleDateString("vi-VN")}
                          </span>
                        </div>
                        {log.description && (
                          <p className="text-on-surface-variant mt-0.5">{log.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full text-xs">
                        {log.hours}h
                      </span>
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="text-on-surface-variant hover:text-red-500 p-1 rounded transition-colors cursor-pointer"
                        title="Xóa log time này"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-outline-variant bg-surface-container-lowest flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-outline-variant text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
