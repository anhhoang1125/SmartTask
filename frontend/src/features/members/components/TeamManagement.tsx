import React from "react";
import type { Project, Member } from "../../../types";
import { InviteMemberCard } from "./team/InviteMemberCard";
import { MembersTable } from "./team/MembersTable";
import { useProjectRole } from "../../../hooks/useProjectRole";

interface TeamManagementProps {
  selectedProject: Project;
  members: Member[];
  loadingMembers: boolean;
  user: any;
  inviteEmail: string;
  setInviteEmail: (val: string) => void;
  inviteRole: string;
  setInviteRole: (val: string) => void;
  inviteError: string | null;
  setInviteError: (val: string | null) => void;
  inviting: boolean;
  handleInviteMember: (e: React.FormEvent) => void;
  handleUpdateRole: (userId: string, role: string) => void;
  handleRemoveMember: (userId: string) => void;
}

export const TeamManagement: React.FC<TeamManagementProps> = ({
  selectedProject,
  members,
  loadingMembers,
  user,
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
}) => {
  const { canManageMembers } = useProjectRole(selectedProject.role);
  const canInvite = canManageMembers;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 flex flex-col gap-4">
        <MembersTable
          selectedProject={selectedProject}
          members={members}
          loadingMembers={loadingMembers}
          currentUserId={user?.id}
          onUpdateRole={handleUpdateRole}
          onRemoveMember={handleRemoveMember}
        />
      </div>

      {canInvite && (
        <div className="flex flex-col gap-4">
          <InviteMemberCard
            inviteEmail={inviteEmail}
            setInviteEmail={setInviteEmail}
            inviteRole={inviteRole}
            setInviteRole={setInviteRole}
            inviteError={inviteError}
            setInviteError={setInviteError}
            inviting={inviting}
            onSubmit={handleInviteMember}
          />
        </div>
      )}
    </div>
  );
};
