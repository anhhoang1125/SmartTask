import { useEffect, useState } from "react";
import type { Member, Project } from "../../../types";
import { API_URL } from "../../../lib/api";

interface UseProjectMembersParams {
  selectedProject: Project | null;
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

export const useProjectMembers = ({
  selectedProject,
  authorizedFetch,
}: UseProjectMembersParams) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);

  const fetchMembers = async (projectId: string) => {
    setLoadingMembers(true);
    try {
      const res = await authorizedFetch(`${API_URL}/projects/${projectId}/members`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMembers(false);
    }
  };

  useEffect(() => {
    if (!selectedProject) {
      setMembers([]);
      return;
    }
    void fetchMembers(selectedProject.id);
  }, [selectedProject]);

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    setInviteError(null);
    setInviting(true);

    try {
      const res = await authorizedFetch(`${API_URL}/projects/${selectedProject.id}/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể thêm thành viên");
      }

      setInviteEmail("");
      setInviteRole("member");
      await fetchMembers(selectedProject.id);
    } catch (err: any) {
      setInviteError(err.message);
    } finally {
      setInviting(false);
    }
  };

  const handleUpdateRole = async (targetUserId: string, newRole: string) => {
    if (!selectedProject) return;

    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/members/${targetUserId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      if (res.ok) {
        await fetchMembers(selectedProject.id);
        return;
      }

      const data = await res.json();
      alert(data.error || "Lỗi cập nhật quyền");
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveMember = async (targetUserId: string) => {
    if (!selectedProject) return;
    if (!window.confirm("Bạn có chắc chắn muốn xóa thành viên này khỏi dự án?")) return;

    try {
      const res = await authorizedFetch(
        `${API_URL}/projects/${selectedProject.id}/members/${targetUserId}`,
        {
          method: "DELETE",
        }
      );

      if (res.ok) {
        await fetchMembers(selectedProject.id);
        return;
      }

      const data = await res.json();
      alert(data.error || "Lỗi xóa thành viên");
    } catch (err) {
      console.error(err);
    }
  };

  return {
    members,
    loadingMembers,
    inviteEmail,
    setInviteEmail,
    inviteRole,
    setInviteRole,
    inviteError,
    setInviteError,
    inviting,
    handleInviteMember,
    handleUpdateRole,
    handleRemoveMember,
    fetchMembers,
  };
};
