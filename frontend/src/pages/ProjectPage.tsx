import React from "react";
import type { Project, Member, WorkflowState, Epic, UserStory, WorkItem } from "../types";
import { BacklogTree, BugTrackingView, KanbanBoard, MyTasksView } from "../features/issues";
import { ReleasesView } from "../features/releases";
import { SprintsView } from "../features/sprints";
import { TeamManagement } from "../features/members";
import { ProjectSettings } from "../features/projects";
import { WorkflowConfig } from "../features/workflows";
import { ReportsView } from "../features/reports";

interface ProjectPageProps {
  selectedProject: Project;
  activeProjectTab: "kanban" | "backlog" | "bugs" | "mytasks" | "sprints" | "releases" | "members" | "workflows" | "settings" | "reports";
  authorizedFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  stories: UserStory[];
  tasks: WorkItem[];
  epics: Epic[];
  states: WorkflowState[];
  members: Member[];
  loadingIssues: boolean;
  issueFilterType: "all" | "task" | "bug";
  setIssueFilterType: (val: "all" | "task" | "bug") => void;
  handleDragStart: (
    e: React.DragEvent,
    id: string,
    type: "epic" | "story" | "task" | "subtask" | "bug"
  ) => void;
  handleDrop: (e: React.DragEvent, statusId: string) => void;
  setActiveIssue: (val: any) => void;
  setShowDetailModal: (val: boolean) => void;
  handleContextualCreate: (
    type: "task" | "bug" | "story" | "epic",
    parentId: string,
    allowedTypes?: ("epic" | "story" | "task" | "subtask" | "bug")[]
  ) => void;
  openCreateIssueModal?: (params: {
    type: "bug";
    allowedTypes: ("epic" | "story" | "task" | "bug" | "subtask")[];
  }) => void;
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
  loadingStates: boolean;
  newStateName: string;
  setNewStateName: (val: string) => void;
  newStateCategory: string;
  setNewStateCategory: (val: string) => void;
  newStateColor: string;
  setNewStateColor: (val: string) => void;
  creatingState: boolean;
  handleCreateState: (e: React.FormEvent) => void;
  editingStateId: string | null;
  setEditingStateId: (val: string | null) => void;
  editingStateName: string;
  setEditingStateName: (val: string) => void;
  editingStateColor: string;
  setEditingStateColor: (val: string) => void;
  editingStateCategory: string;
  setEditingStateCategory: (val: string) => void;
  savingState: boolean;
  handleUpdateState: (stateId: string) => void;
  handleMoveState: (stateId: string, targetPosition: number) => void;
  requestDeleteState: (stateId: string) => void;
  pendingDeleteState: WorkflowState | null;
  cancelDeleteState: () => void;
  confirmDeleteState: () => void;
  workflowToast: {
    title: string;
    message: string;
    variant?: "error" | "success" | "info";
  } | null;
  dismissWorkflowToast: () => void;
  editProjName: string;
  setEditProjName: (val: string) => void;
  editProjDesc: string;
  setEditProjDesc: (val: string) => void;
  editProjStart: string;
  setEditProjStart: (val: string) => void;
  editProjTarget: string;
  setEditProjTarget: (val: string) => void;
  editProjStatus: string;
  setEditProjStatus: (val: string) => void;
  editError: string | null;
  setEditError: (val: string | null) => void;
  editSuccess: string | null;
  setEditSuccess: (val: string | null) => void;
  updatingProject: boolean;
  handleUpdateProjectSettings: (e: React.FormEvent) => void;
  handleArchiveProject: () => void;
  handleRestoreProject: () => void;
}

export const ProjectPage: React.FC<ProjectPageProps> = ({
  selectedProject,
  activeProjectTab,
  authorizedFetch,
  stories,
  tasks,
  epics,
  states,
  members,
  loadingIssues,
  issueFilterType,
  setIssueFilterType,
  handleDragStart,
  handleDrop,
  setActiveIssue,
  setShowDetailModal,
  handleContextualCreate,
  openCreateIssueModal,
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
  loadingStates,
  newStateName,
  setNewStateName,
  newStateCategory,
  setNewStateCategory,
  newStateColor,
  setNewStateColor,
  creatingState,
  handleCreateState,
  editingStateId,
  setEditingStateId,
  editingStateName,
  setEditingStateName,
  editingStateColor,
  setEditingStateColor,
  editingStateCategory,
  setEditingStateCategory,
  savingState,
  handleUpdateState,
  handleMoveState,
  requestDeleteState,
  pendingDeleteState,
  cancelDeleteState,
  confirmDeleteState,
  workflowToast,
  dismissWorkflowToast,
  editProjName,
  setEditProjName,
  editProjDesc,
  setEditProjDesc,
  editProjStart,
  setEditProjStart,
  editProjTarget,
  setEditProjTarget,
  editProjStatus,
  setEditProjStatus,
  editError,
  setEditError,
  editSuccess,
  setEditSuccess,
  updatingProject,
  handleUpdateProjectSettings,
  handleArchiveProject,
  handleRestoreProject,
}) => {
  return (
    <div className="h-full">
      {activeProjectTab === "kanban" && (
        <KanbanBoard
          selectedProject={selectedProject}
          stories={stories}
          tasks={tasks}
          states={states}
          members={members}
          loadingIssues={loadingIssues}
          issueFilterType={issueFilterType}
          setIssueFilterType={setIssueFilterType}
          handleDragStart={handleDragStart}
          handleDrop={handleDrop}
          setActiveIssue={setActiveIssue}
          setShowDetailModal={setShowDetailModal}
          handleContextualCreate={handleContextualCreate}
        />
      )}

      {activeProjectTab === "backlog" && (
        <BacklogTree
          selectedProject={selectedProject}
          epics={epics}
          stories={stories}
          tasks={tasks}
          states={states}
          loadingIssues={loadingIssues}
          handleContextualCreate={handleContextualCreate}
          setActiveIssue={setActiveIssue}
          setShowDetailModal={setShowDetailModal}
        />
      )}

      {activeProjectTab === "bugs" && (
        <BugTrackingView
          selectedProject={selectedProject}
          tasks={tasks}
          stories={stories}
          states={states}
          members={members}
          loadingIssues={loadingIssues}
          setActiveIssue={setActiveIssue}
          setShowDetailModal={setShowDetailModal}
          openCreateIssueModal={
            openCreateIssueModal ||
            (({ type, allowedTypes }) =>
              handleContextualCreate(type, "", allowedTypes))
          }
        />
      )}

      {activeProjectTab === "mytasks" && (
        <MyTasksView
          selectedProject={selectedProject}
          tasks={tasks}
          stories={stories}
          states={states}
          members={members}
          loadingIssues={loadingIssues}
          user={user}
          setActiveIssue={setActiveIssue}
          setShowDetailModal={setShowDetailModal}
        />
      )}

      {activeProjectTab === "sprints" && (
        <SprintsView
          selectedProject={selectedProject}
          authorizedFetch={authorizedFetch}
          allTasks={tasks}
          allStories={stories}
          states={states}
          setActiveIssue={setActiveIssue}
          setShowDetailModal={setShowDetailModal}
        />
      )}

      {activeProjectTab === "releases" && (
        <ReleasesView
          selectedProject={selectedProject}
          authorizedFetch={authorizedFetch}
          allTasks={tasks}
          allStories={stories}
          states={states}
          setActiveIssue={setActiveIssue}
          setShowDetailModal={setShowDetailModal}
        />
      )}

      {activeProjectTab === "members" && (
        <TeamManagement
          selectedProject={selectedProject}
          members={members}
          loadingMembers={loadingMembers}
          user={user}
          inviteEmail={inviteEmail}
          setInviteEmail={setInviteEmail}
          inviteRole={inviteRole}
          setInviteRole={setInviteRole}
          inviteError={inviteError}
          setInviteError={setInviteError}
          inviting={inviting}
          handleInviteMember={handleInviteMember}
          handleUpdateRole={handleUpdateRole}
          handleRemoveMember={handleRemoveMember}
        />
      )}

      {activeProjectTab === "workflows" && (
        <WorkflowConfig
          selectedProject={selectedProject}
          states={states}
          loadingStates={loadingStates}
          newStateName={newStateName}
          setNewStateName={setNewStateName}
          newStateCategory={newStateCategory}
          setNewStateCategory={setNewStateCategory}
          newStateColor={newStateColor}
          setNewStateColor={setNewStateColor}
          creatingState={creatingState}
          handleCreateState={handleCreateState}
          editingStateId={editingStateId}
          setEditingStateId={setEditingStateId}
          editingStateName={editingStateName}
          setEditingStateName={setEditingStateName}
          editingStateColor={editingStateColor}
          setEditingStateColor={setEditingStateColor}
          editingStateCategory={editingStateCategory}
          setEditingStateCategory={setEditingStateCategory}
          savingState={savingState}
          handleUpdateState={handleUpdateState}
          handleMoveState={handleMoveState}
          requestDeleteState={requestDeleteState}
          pendingDeleteState={pendingDeleteState}
          cancelDeleteState={cancelDeleteState}
          confirmDeleteState={confirmDeleteState}
          workflowToast={workflowToast}
          dismissWorkflowToast={dismissWorkflowToast}
        />
      )}

      {activeProjectTab === "settings" && (
        <ProjectSettings
          selectedProject={selectedProject}
          editProjName={editProjName}
          setEditProjName={setEditProjName}
          editProjDesc={editProjDesc}
          setEditProjDesc={setEditProjDesc}
          editProjStart={editProjStart}
          setEditProjStart={setEditProjStart}
          editProjTarget={editProjTarget}
          setEditProjTarget={setEditProjTarget}
          editProjStatus={editProjStatus}
          setEditProjStatus={setEditProjStatus}
          editError={editError}
          setEditError={setEditError}
          editSuccess={editSuccess}
          setEditSuccess={setEditSuccess}
          updatingProject={updatingProject}
          handleUpdateProjectSettings={handleUpdateProjectSettings}
          handleArchiveProject={handleArchiveProject}
          handleRestoreProject={handleRestoreProject}
        />
      )}
      {activeProjectTab === "reports" && (
        <ReportsView
          selectedProject={selectedProject}
          members={members}
          states={states}
          authorizedFetch={authorizedFetch}
          tasks={tasks}
          setActiveIssue={setActiveIssue}
          setShowDetailModal={setShowDetailModal}
        />
      )}
    </div>
  );
};
