export const LEARNING_LEVELS = [
  { level: 1, name: 'Ultra Beginner', description: 'Computers, programming basics, compilers, interpreters, IDEs, algorithms' },
  { level: 2, name: 'Absolute Beginner', description: 'Setup, first program, syntax, variables, data types, operators, I/O' },
  { level: 3, name: 'Beginner', description: 'Conditionals, loops, patterns, functions/methods, basic arrays' },
  { level: 4, name: 'Intermediate', description: 'Strings, 2D arrays, OOP, exceptions, collections, file handling' },
  { level: 5, name: 'Upper Intermediate', description: 'Linked lists, stacks, queues, hashing, searching, sorting, recursion, Big-O' },
  { level: 6, name: 'Advanced', description: 'Trees, graphs, advanced DP, greedy, backtracking, design patterns' },
  { level: 7, name: 'Expert', description: 'System design, database internals, networking, OS, concurrency' },
  { level: 8, name: 'Extreme / Mastery', description: 'Competitive programming, large-scale architecture, performance optimization' },
];

export const MASTERY_THRESHOLDS = {
  minAccuracyPercent: 70,
  minQuestionsAttempted: 2,
  requireLessonCompletion: true,
  highAccuracyThreshold: 85,
  weakAccuracyThreshold: 60,
};
