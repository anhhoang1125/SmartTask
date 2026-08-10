import type { Epic, UserStory, WorkItem, WorkflowState } from "../../../types";

interface IssueRuleContext {
  stories: UserStory[];
  tasks: WorkItem[];
  states: WorkflowState[];
}

export const isDoneStatus = (
  states: WorkflowState[],
  statusId?: string | null
) => states.find((state) => state.id === statusId)?.category === "DONE";

export const hasIncompleteChildren = (
  issue: any,
  context: IssueRuleContext
) => {
  if (!issue) return false;

  const { stories, tasks, states } = context;

  if (issue.type === "epic") {
    const childStories = stories.filter((story) => story.epicId === issue.id);
    return childStories.some((story) => !isDoneStatus(states, story.statusId));
  }

  if (issue.type === "story") {
    const childTasks = tasks.filter((task) => task.storyId === issue.id);
    return childTasks.some((task) => !isDoneStatus(states, task.statusId));
  }

  if (issue.type === "task" || issue.type === "bug") {
    const sourceTask = tasks.find((task) => task.id === issue.id) || issue;
    return (sourceTask.subtasks || []).some(
      (subtask: any) => !isDoneStatus(states, subtask.statusId)
    );
  }

  return false;
};

export const validateParentDoneTransition = ({
  issue,
  nextStatusId,
  context,
  onInvalid,
}: {
  issue: Epic | UserStory | WorkItem | any;
  nextStatusId: string;
  context: IssueRuleContext;
  onInvalid?: (message: string) => void;
}) => {
  if (!issue || !isDoneStatus(context.states, nextStatusId)) return true;
  if (!hasIncompleteChildren(issue, context)) return true;

  onInvalid?.("Không thể chuyển Parent sang DONE khi vẫn còn Child Item chưa DONE.");
  return false;
};
