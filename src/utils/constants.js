// exporting the constanst that are used in the whole file  to avoid typo

// exporting user type
export const UserRolesEnum = {
  ADMIN: "admin",
  PROJECT_ADMIN: "project_admin",
  MEMBER: "member",
};

// here only the values are exported but in the form of array
export const AvailableUserRole = Object.values(UserRolesEnum);

// exporting the statuses of the task
export const TaskStatusEnum = {
  TODO: "todo",
  IN_PROGRESS:'in_progress',
  DONE:"done"
};

// exporting just values of the task
export const AvailableTaskStatuses=Object.values(TaskStatusEnum);
