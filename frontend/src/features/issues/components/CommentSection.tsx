import React, { useState, useEffect, useCallback } from "react";
import { API_URL } from "../../../lib/api";

interface Author {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
}

export interface CommentItem {
  id: string;
  entityType: string;
  entityId: string;
  projectId: string;
  authorId: string;
  parentId?: string | null;
  content: string;
  isEdited: boolean;
  editedAt?: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  author: Author;
}

interface CommentSectionProps {
  entityType: string;
  entityId: string;
  projectId: string;
  authorizedFetch?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  showToast?: (
    message: string,
    options?: { title?: string; variant?: "error" | "success" | "info" }
  ) => void;
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  entityType,
  entityId,
  projectId,
  authorizedFetch,
  showToast,
}) => {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newCommentContent, setNewCommentContent] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState<string>("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState<string>("");

  const fetchComments = useCallback(async () => {
    if (!entityId || !projectId) return;
    setLoading(true);
    try {
      const fetchFn = authorizedFetch || fetch;
      const res = await fetchFn(
        `${API_URL}/comments?entityType=${entityType}&entityId=${entityId}&projectId=${projectId}`
      );
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (err) {
      console.error("Error loading comments:", err);
    } finally {
      setLoading(false);
    }
  }, [entityType, entityId, projectId, authorizedFetch]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleCreateComment = async (e?: React.SyntheticEvent, parentId?: string) => {
    if (e) e.preventDefault();
    const content = parentId ? replyContent.trim() : newCommentContent.trim();
    if (!content) return;

    setSubmitting(true);
    try {
      const fetchFn = authorizedFetch || fetch;
      const res = await fetchFn(`${API_URL}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType,
          entityId,
          projectId,
          content,
          parentId: parentId || null,
        }),
      });

      if (res.ok) {
        if (parentId) {
          setReplyContent("");
          setReplyingToId(null);
        } else {
          setNewCommentContent("");
        }
        if (showToast) showToast("Đã thêm bình luận", { variant: "success" });
        await fetchComments();
      } else {
        const errData = await res.json().catch(() => ({}));
        if (showToast) {
          showToast(errData.error || "Không thể gửi bình luận", { variant: "error" });
        }
      }
    } catch (err) {
      console.error("Error posting comment:", err);
      if (showToast) showToast("Lỗi kết nối máy chủ", { variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditComment = async (commentId: string) => {
    if (!editContent.trim()) return;
    setSubmitting(true);
    try {
      const fetchFn = authorizedFetch || fetch;
      const res = await fetchFn(`${API_URL}/comments/${commentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent.trim() }),
      });

      if (res.ok) {
        setEditingCommentId(null);
        setEditContent("");
        if (showToast) showToast("Đã cập nhật bình luận", { variant: "success" });
        await fetchComments();
      } else {
        const errData = await res.json().catch(() => ({}));
        if (showToast) {
          showToast(errData.error || "Không thể cập nhật bình luận", { variant: "error" });
        }
      }
    } catch (err) {
      console.error("Error editing comment:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bình luận này?")) return;
    try {
      const fetchFn = authorizedFetch || fetch;
      const res = await fetchFn(`${API_URL}/comments/${commentId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        if (showToast) showToast("Đã xóa bình luận", { variant: "success" });
        await fetchComments();
      }
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  const topLevelComments = comments.filter((c) => !c.parentId);
  const getReplies = (parentId: string) => comments.filter((c) => c.parentId === parentId);

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const renderComment = (comment: CommentItem, isReply = false) => {
    const isEditing = editingCommentId === comment.id;
    const isReplying = replyingToId === comment.id;
    const replies = getReplies(comment.id);

    return (
      <div
        key={comment.id}
        className={`flex gap-3 text-sm ${isReply ? "mt-2.5 pl-3 border-l-2 border-slate-200" : "mt-3"}`}
      >
        <div className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0 border border-primary/20">
          {comment.author?.avatarUrl ? (
            <img
              src={comment.author.avatarUrl}
              alt={comment.author.fullName}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            getInitials(comment.author?.fullName || comment.author?.email || "User")
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800 text-xs">
                  {comment.author?.fullName || comment.author?.email}
                </span>
                <span className="text-[11px] text-slate-400">
                  {formatDate(comment.createdAt)}
                </span>
                {comment.isEdited && (
                  <span className="text-[10px] bg-slate-200 text-slate-600 px-1 py-0.2 rounded italic">
                    đã sửa
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 opacity-70 hover:opacity-100 transition-opacity">
                {!isReply && (
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingToId(isReplying ? null : comment.id);
                      setReplyContent("");
                    }}
                    className="text-xs text-primary hover:underline px-1 py-0.5 rounded cursor-pointer flex items-center gap-0.5"
                  >
                    <span className="material-symbols-outlined text-[13px]">reply</span>
                    <span>Trả lời</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingCommentId(isEditing ? null : comment.id);
                    setEditContent(comment.content);
                  }}
                  className="text-xs text-slate-500 hover:text-primary p-0.5 rounded cursor-pointer"
                  title="Sửa"
                >
                  <span className="material-symbols-outlined text-[14px]">edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteComment(comment.id)}
                  className="text-xs text-slate-500 hover:text-red-600 p-0.5 rounded cursor-pointer"
                  title="Xóa"
                >
                  <span className="material-symbols-outlined text-[14px]">delete</span>
                </button>
              </div>
            </div>

            {isEditing ? (
              <div className="mt-2 space-y-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={2}
                  className="w-full p-2 text-xs border border-primary/40 rounded-md outline-none bg-white"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingCommentId(null)}
                    className="px-2 py-1 text-xs border border-slate-300 rounded text-slate-600 hover:bg-slate-100"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    disabled={submitting || !editContent.trim()}
                    onClick={() => handleEditComment(comment.id)}
                    className="px-2.5 py-1 text-xs bg-primary text-white rounded hover:opacity-90 disabled:opacity-50"
                  >
                    Lưu
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-700 whitespace-pre-wrap leading-normal">
                {comment.content}
              </p>
            )}
          </div>

          {isReplying && (
            <div className="mt-2 pl-2">
              <div className="flex gap-2 items-start">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                      void handleCreateComment(e, comment.id);
                    }
                  }}
                  placeholder={`Trả lời ${comment.author?.fullName}... (Ctrl+Enter để gửi)`}
                  rows={2}
                  className="flex-1 p-2 text-xs border border-slate-300 rounded-lg outline-none focus:border-primary bg-white"
                  autoFocus
                />
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleCreateComment(e, comment.id)}
                    disabled={submitting || !replyContent.trim()}
                    className="px-3 py-1 bg-primary text-white text-xs rounded-md hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "..." : "Gửi"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyingToId(null)}
                    className="px-3 py-1 text-xs border border-slate-300 text-slate-600 rounded-md hover:bg-slate-100 cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            </div>
          )}

          {replies.length > 0 && (
            <div className="space-y-1.5">
              {replies.map((reply) => renderComment(reply, true))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="pt-2">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px] text-primary">chat</span>
          Bình luận ({comments.length})
        </h4>
        <button
          type="button"
          onClick={fetchComments}
          className="text-xs text-slate-400 hover:text-primary flex items-center gap-0.5 cursor-pointer"
          title="Tải lại bình luận"
        >
          <span className="material-symbols-outlined text-[13px]">refresh</span>
          Tải lại
        </button>
      </div>

      <div className="mb-3">
        <div className="relative">
          <textarea
            value={newCommentContent}
            onChange={(e) => setNewCommentContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                void handleCreateComment(e);
              }
            }}
            placeholder="Viết bình luận hoặc trao đổi về issue này... (Ctrl+Enter để gửi)"
            rows={2}
            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 bg-slate-50 focus:bg-white transition-all"
          />
          <div className="flex items-center justify-between mt-1.5">
            <span className="text-[11px] text-slate-400 italic">
              Ctrl+Enter để gửi
            </span>
            <button
              type="button"
              onClick={(e) => handleCreateComment(e)}
              disabled={submitting || !newCommentContent.trim()}
              className="px-3 py-1.5 bg-primary text-white text-xs font-semibold rounded-md hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
            >
              {submitting && (
                <span className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              )}
              <span className="material-symbols-outlined text-[14px]">send</span>
              Gửi
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          Đang tải...
        </div>
      ) : comments.length === 0 ? (
        <div className="py-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
          Chưa có bình luận nào.
        </div>
      ) : (
        <div className="space-y-2">
          {topLevelComments.map((comment) => renderComment(comment))}
        </div>
      )}
    </div>
  );
};
