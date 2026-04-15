type BadgeStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed' | 'NoShow';

interface BadgeProps {
  status: BadgeStatus;
}

const statusConfig: Record<BadgeStatus, { label: string; classes: string }> = {
  Pending: {
    label: 'Pending',
    classes: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  },
  Confirmed: {
    label: 'Confirmed',
    classes: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  },
  Cancelled: {
    label: 'Cancelled',
    classes: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  },
  Completed: {
    label: 'Completed',
    classes: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  },
  NoShow: {
    label: 'No Show',
    classes: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400',
  },
};

export function Badge({ status }: BadgeProps) {
  const { label, classes } = statusConfig[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}>
      {label}
    </span>
  );
}
