import React, { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Auth } from "./components/Auth";
import { Sidebar } from "./components/Sidebar";
import { LandingPage } from "./pages/LandingPage";
import { Header } from "./components/Header";
import { WorkspacePage } from "./pages/WorkspacePage";
import { ProjectPage } from "./pages/ProjectPage";
import {
  CreateIssueModal,
  EditIssueModal,
  NotificationToast,
  useProjectIssues,
} from "./features/issues";
import {
  CreateProjectModal,
  useProjectSettings,
  useWorkspaceProjects,
} from "./features/projects";
import { useProjectMembers } from "./features/members";
import { useWorkflowStates } from "./features/workflows";

type AppToast = {
  title?: string;
  message: string;
  variant?: "error" | "success" | "info";
} | null;

type AppToastOptions = {
  title?: string;
  variant?: "error" | "success" | "info";
};

export const Dashboard: React.FC = () => {
  const { user, accessToken, authorizedFetch } = useAuth();
  const [toast, setToast] = useState<AppToast>(null);

  const showToast = (message: string, options?: AppToastOptions) => {
    setToast({
      title: options?.title,
      message,
      variant: options?.variant,
    });
  };

  const workspace = useWorkspaceProjects({
    accessToken,
    authorizedFetch,
  });

  const workflow = useWorkflowStates({
    selectedProject: workspace.selectedProject,
    authorizedFetch,
  });

  const members = useProjectMembers({
    selectedProject: workspace.selectedProject,
    authorizedFetch,
  });

  const issues = useProjectIssues({
    selectedProject: workspace.selectedProject,
    states: workflow.states,
    authorizedFetch,
    showToast,
  });

  const projectSettings = useProjectSettings({
    selectedProject: workspace.selectedProject,
    setSelectedProject: workspace.setSelectedProject,
    fetchProjects: workspace.fetchProjects,
    authorizedFetch,
  });

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const showLoginSuccess = sessionStorage.getItem("show_login_success_toast");
    const showRegisterSuccess = sessionStorage.getItem("show_register_success_toast");
    if (showLoginSuccess) {
      showToast("", {
        title: "ĐĂNG NHẬP THÀNH CÔNG",
        variant: "success",
      });
      sessionStorage.removeItem("show_login_success_toast");
    } else if (showRegisterSuccess) {
      showToast("", {
        title: "ĐĂNG KÝ THÀNH CÔNG",
        variant: "success",
      });
      sessionStorage.removeItem("show_register_success_toast");
    }
  }, []);

  return (
    <div className="font-body-md text-on-surface flex h-screen overflow-hidden bg-background w-full">
      {toast && (
        <NotificationToast
          title={toast.title || "Thông báo"}
          message={toast.message}
          variant={toast.variant || "info"}
          onClose={() => setToast(null)}
        />
      )}

      <Sidebar
        currentTab={workspace.currentTab}
        setCurrentTab={workspace.setCurrentTab}
        selectedProject={workspace.selectedProject}
        setSelectedProject={workspace.setSelectedProject}
        activeProjectTab={workspace.activeProjectTab}
        setActiveProjectTab={workspace.setActiveProjectTab}
      />

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header
          selectedProject={workspace.selectedProject}
          searchQuery={workspace.searchQuery}
          setSearchQuery={workspace.setSearchQuery}
        />

        <main
          className={`flex-1 overflow-y-auto relative bg-background ${
            workspace.selectedProject &&
            (workspace.activeProjectTab === "kanban" ||
              workspace.activeProjectTab === "backlog" ||
              workspace.activeProjectTab === "bugs" ||
              workspace.activeProjectTab === "workflows")
              ? "p-0"
              : "p-container-margin"
          }`}
        >
          {!workspace.selectedProject ? (
            <WorkspacePage
              currentTab={workspace.currentTab}
              user={user}
              searchQuery={workspace.searchQuery}
              filteredProjects={workspace.filteredProjects}
              loadingProjects={workspace.loadingProjects}
              onNavigate={workspace.setCurrentTab}
              onOpenCreateProject={workspace.openCreateProjectModal}
              onSelectProject={workspace.handleSelectProject}
            />
          ) : (
            <ProjectPage
              selectedProject={workspace.selectedProject}
              activeProjectTab={workspace.activeProjectTab}
              authorizedFetch={authorizedFetch}
              stories={issues.stories}
              tasks={issues.tasks}
              epics={issues.epics}
              states={workflow.states}
              members={members.members}
              loadingIssues={issues.loadingIssues}
              issueFilterType={issues.issueFilterType}
              setIssueFilterType={issues.setIssueFilterType}
              handleDragStart={issues.handleDragStart}
              handleDrop={issues.handleDrop}
              setActiveIssue={issues.setActiveIssue}
              setShowDetailModal={issues.setShowDetailModal}
              handleContextualCreate={issues.handleContextualCreate}
              openCreateIssueModal={issues.openCreateIssueModal}
              loadingMembers={members.loadingMembers}
              user={user}
              inviteEmail={members.inviteEmail}
              setInviteEmail={members.setInviteEmail}
              inviteRole={members.inviteRole}
              setInviteRole={members.setInviteRole}
              inviteError={members.inviteError}
              setInviteError={members.setInviteError}
              inviting={members.inviting}
              handleInviteMember={members.handleInviteMember}
              handleUpdateRole={members.handleUpdateRole}
              handleRemoveMember={members.handleRemoveMember}
              loadingStates={workflow.loadingStates}
              newStateName={workflow.newStateName}
              setNewStateName={workflow.setNewStateName}
              newStateCategory={workflow.newStateCategory}
              setNewStateCategory={workflow.setNewStateCategory}
              newStateColor={workflow.newStateColor}
              setNewStateColor={workflow.setNewStateColor}
              creatingState={workflow.creatingState}
              handleCreateState={workflow.handleCreateState}
              editingStateId={workflow.editingStateId}
              setEditingStateId={workflow.setEditingStateId}
              editingStateName={workflow.editingStateName}
              setEditingStateName={workflow.setEditingStateName}
              editingStateColor={workflow.editingStateColor}
              setEditingStateColor={workflow.setEditingStateColor}
              editingStateCategory={workflow.editingStateCategory}
              setEditingStateCategory={workflow.setEditingStateCategory}
              savingState={workflow.savingState}
              handleUpdateState={workflow.handleUpdateState}
              handleMoveState={workflow.handleMoveState}
              requestDeleteState={workflow.requestDeleteState}
              pendingDeleteState={workflow.pendingDeleteState}
              cancelDeleteState={workflow.cancelDeleteState}
              confirmDeleteState={workflow.confirmDeleteState}
              workflowToast={workflow.workflowToast}
              dismissWorkflowToast={workflow.dismissWorkflowToast}
              editProjName={projectSettings.editProjName}
              setEditProjName={projectSettings.setEditProjName}
              editProjDesc={projectSettings.editProjDesc}
              setEditProjDesc={projectSettings.setEditProjDesc}
              editProjStart={projectSettings.editProjStart}
              setEditProjStart={projectSettings.setEditProjStart}
              editProjTarget={projectSettings.editProjTarget}
              setEditProjTarget={projectSettings.setEditProjTarget}
              editProjStatus={projectSettings.editProjStatus}
              setEditProjStatus={projectSettings.setEditProjStatus}
              editError={projectSettings.editError}
              setEditError={projectSettings.setEditError}
              editSuccess={projectSettings.editSuccess}
              setEditSuccess={projectSettings.setEditSuccess}
              updatingProject={projectSettings.updatingProject}
              handleUpdateProjectSettings={projectSettings.handleUpdateProjectSettings}
              handleArchiveProject={projectSettings.handleArchiveProject}
              handleRestoreProject={projectSettings.handleRestoreProject}
            />
          )}
        </main>
      </div>

      <CreateProjectModal
        isOpen={workspace.showCreateModal}
        onClose={workspace.closeCreateProjectModal}
        onSubmit={workspace.handleCreateProject}
        creating={workspace.creating}
        createError={workspace.createError}
        projectName={workspace.newProjName}
        projectKey={workspace.newProjKey}
        projectDescription={workspace.newProjDesc}
        projectStartDate={workspace.newProjStart}
        projectTargetDate={workspace.newProjTarget}
        onNameChange={workspace.handleNameChange}
        onKeyChange={workspace.setNewProjKey}
        onDescriptionChange={workspace.setNewProjDesc}
        onStartDateChange={workspace.setNewProjStart}
        onTargetDateChange={workspace.setNewProjTarget}
      />

      {workspace.selectedProject && (
        <CreateIssueModal
          isOpen={issues.showCreateIssueModal}
          onClose={() => issues.setShowCreateIssueModal(false)}
          allowedIssueTypes={issues.createIssueAllowedTypes}
          createIssueType={issues.createIssueType}
          setCreateIssueType={issues.setCreateIssueType}
          createIssueTitle={issues.createIssueTitle}
          setCreateIssueTitle={issues.setCreateIssueTitle}
          createIssueDesc={issues.createIssueDesc}
          setCreateIssueDesc={issues.setCreateIssueDesc}
          createIssuePriority={issues.createIssuePriority}
          setCreateIssuePriority={issues.setCreateIssuePriority}
          createIssueStatusId={issues.createIssueStatusId || issues.initialCreateIssueStatusId}
          setCreateIssueStatusId={issues.setCreateIssueStatusId}
          createIssueProgress={issues.createIssueProgress}
          setCreateIssueProgress={issues.setCreateIssueProgress}
          createIssueAssigneeId={issues.createIssueAssigneeId}
          setCreateIssueAssigneeId={issues.setCreateIssueAssigneeId}
          createIssueEpicId={issues.createIssueEpicId}
          setCreateIssueEpicId={issues.setCreateIssueEpicId}
          createIssueStoryId={issues.createIssueStoryId}
          setCreateIssueStoryId={issues.setCreateIssueStoryId}
          createIssueTaskId={issues.createIssueTaskId}
          setCreateIssueTaskId={issues.setCreateIssueTaskId}
          createIssueLockedParent={issues.createIssueLockedParent}
          createIssueSeverity={issues.createIssueSeverity}
          setCreateIssueSeverity={issues.setCreateIssueSeverity}
          createIssueLinkedTaskId={issues.createIssueLinkedTaskId}
          setCreateIssueLinkedTaskId={issues.setCreateIssueLinkedTaskId}
          createIssueEstHours={issues.createIssueEstHours}
          setCreateIssueEstHours={issues.setCreateIssueEstHours}
          createIssueActualHours={issues.createIssueActualHours}
          setCreateIssueActualHours={issues.setCreateIssueActualHours}
          createIssueStoryPoints={issues.createIssueStoryPoints}
          setCreateIssueStoryPoints={issues.setCreateIssueStoryPoints}
          createIssueStartDate={issues.createIssueStartDate}
          setCreateIssueStartDate={issues.setCreateIssueStartDate}
          createIssueDueDate={issues.createIssueDueDate}
          setCreateIssueDueDate={issues.setCreateIssueDueDate}
          createIssueActualDate={issues.createIssueActualDate}
          setCreateIssueActualDate={issues.setCreateIssueActualDate}
          createIssueLabels={issues.createIssueLabels}
          setCreateIssueLabels={issues.setCreateIssueLabels}
          creatingIssue={issues.creatingIssue}
          createIssueError={issues.createIssueError}
          setCreateIssueError={issues.setCreateIssueError}
          members={members.members}
          epics={issues.epics}
          stories={issues.stories}
          tasks={issues.tasks}
          states={workflow.states}
          onSubmit={issues.handleCreateIssue}
        />
      )}

      {issues.showDetailModal && issues.activeIssue && workspace.selectedProject && (
        <EditIssueModal
          isOpen={issues.showDetailModal}
          activeIssue={issues.activeIssue}
          setActiveIssue={issues.setActiveIssue}
          onClose={() => {
            issues.setShowDetailModal(false);
            issues.setActiveIssue(null);
          }}
          updatingIssue={issues.updatingIssue}
          detailError={issues.detailError}
          selectedProject={workspace.selectedProject}
          epics={issues.epics}
          stories={issues.stories}
          tasks={issues.tasks}
          states={workflow.states}
          members={members.members}
          handleUpdateIssue={issues.handleUpdateIssue}
          handleDeleteIssue={issues.handleDeleteIssue}
          onOpenCreateSubtask={issues.handleOpenCreateSubtask}
          onToggleSubtaskStatus={issues.handleToggleSubtaskStatus}
          onEditSubtask={issues.handleEditSubtask}
          onDeleteSubtask={issues.handleDeleteSubtask}
          authorizedFetch={authorizedFetch}
          showToast={showToast}
          refreshIssues={() => {
            if (workspace.selectedProject) {
              issues.fetchIssues(workspace.selectedProject.id);
            }
          }}
        />
      )}
    </div>
  );
};

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  const openAuth = (mode: "login" | "register" = "login") => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-background">
        <div className="w-10 h-10 border-4 border-outline-variant border-t-primary rounded-full animate-spin" />
        <p className="font-label-md text-label-md text-on-surface-variant">
          Đang tải cấu hình...
        </p>
      </div>
    );
  }

  if (user) return <Dashboard />;

  return (
    <>
      <LandingPage onOpenAuth={openAuth} />

      {/* Auth Modal Overlay */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(5px)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAuthModal(false);
          }}
        >
          <div className="relative w-full max-w-[840px] animate-in fade-in zoom-in-95 duration-200 shadow-2xl rounded-2xl">
            {/* Close button */}
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute -top-3.5 -right-3.5 z-[210] w-8 h-8 bg-slate-900 text-white rounded-full shadow-xl flex items-center justify-center hover:bg-slate-800 hover:scale-110 transition-all cursor-pointer border border-slate-700"
              title="Đóng"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
            <Auth defaultMode={authMode} isModal={true} />
          </div>
        </div>
      )}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

