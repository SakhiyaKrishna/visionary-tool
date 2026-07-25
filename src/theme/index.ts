/**
 * TealWork Unified Theme Module
 * Combines colors, typography, and helper functions for component styling.
 */

import { colors } from './colors';
import { fonts } from './fonts';

export { colors } from './colors';
export { fonts } from './fonts';

export const theme = {
  colors,
  fonts,
  borderRadius: {
    sm: '0.375rem',  // 6px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px
    xl: '1rem',      // 16px
    '2xl': '1.5rem',  // 24px
    full: '9999px',
  },
  shadows: {
    xs: '0 1px 2px 0 rgba(13, 148, 136, 0.05)',
    sm: '0 2px 4px -1px rgba(13, 148, 136, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.04)',
    md: '0 4px 6px -1px rgba(13, 148, 136, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(13, 148, 136, 0.12), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
} as const;

/**
 * Get CSS classes or color object for a task priority badge
 */
export const getPriorityTheme = (priority: 'urgent' | 'high' | 'medium' | 'low') => {
  return colors.priority[priority] || colors.priority.low;
};

/**
 * Get CSS classes or color object for a task status badge
 */
export const getTaskStatusTheme = (status: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done') => {
  return colors.taskStatus[status] || colors.taskStatus.todo;
};

export default theme;
