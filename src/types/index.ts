const TaskStatus = {
  ToDo: "TODO",
  InProgress: "IN_PROGRESS",
  Completed: "COMPLETED",
} as const;

type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
}

export interface Column {
  id: TaskStatus;
  title: string;
}
