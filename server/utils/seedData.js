import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import { CodingProblem } from '../models/CodingProblem.js';
import { seedCurriculumEngine } from './curriculumSeed.js';
import { seedReferencesAndBooks } from './referenceSeed.js';

const COURSES_SEED = [
  {
    slug: 'c-programming',
    title: 'C Programming',
    category: 'Systems & Foundations',
    difficulty: 'Beginner',
    duration: '18 hours',
    description:
      'Build rock-solid programming fundamentals with memory management, pointers, arrays, structures, and file I/O in C.',
    objectives: [
      'Understand variables, data types, operators, and control flow',
      'Master functions, recursion, arrays, and strings',
      'Work confidently with pointers and dynamic memory allocation',
    ],
    chapters: [
      { slug: 'c-ch-1', title: 'Introduction & Basics', order: 1, prerequisiteSlug: null },
      { slug: 'c-ch-2', title: 'Control Flow & Loops', order: 2, prerequisiteSlug: 'c-ch-1' },
      { slug: 'c-ch-3', title: 'Pointers & Memory', order: 3, prerequisiteSlug: 'c-ch-2' },
    ],
    lessons: [
      { slug: 'c-l-1', chapterSlug: 'c-ch-1', chapterTitle: 'Introduction & Basics', order: 1, title: 'Setting Up C & First Program', duration: '15 min' },
      { slug: 'c-l-2', chapterSlug: 'c-ch-1', chapterTitle: 'Introduction & Basics', order: 2, title: 'Variables, Constants & Data Types', duration: '20 min' },
      { slug: 'c-l-3', chapterSlug: 'c-ch-2', chapterTitle: 'Control Flow & Loops', order: 3, title: 'if-else & switch Statements', duration: '20 min' },
      { slug: 'c-l-4', chapterSlug: 'c-ch-2', chapterTitle: 'Control Flow & Loops', order: 4, title: 'for, while, and do-while Loops', duration: '25 min' },
      { slug: 'c-l-5', chapterSlug: 'c-ch-3', chapterTitle: 'Pointers & Memory', order: 5, title: 'Understanding Pointers & Addresses', duration: '30 min' },
      { slug: 'c-l-6', chapterSlug: 'c-ch-3', chapterTitle: 'Pointers & Memory', order: 6, title: 'malloc, calloc & free', duration: '25 min' },
    ],
  },
  {
    slug: 'cpp',
    title: 'C++',
    category: 'Object-Oriented & Competitive',
    difficulty: 'Intermediate',
    duration: '24 hours',
    description:
      'Learn modern C++ from syntax basics to Object-Oriented Programming and the Standard Template Library (STL).',
    objectives: [
      'Write clean C++ using references, namespaces, and I/O streams',
      'Design classes, inheritance, polymorphism, and encapsulation',
      'Solve algorithmic problems faster using STL vectors, maps, and sets',
    ],
    chapters: [
      { slug: 'cpp-ch-1', title: 'C++ Fundamentals', order: 1, prerequisiteSlug: null },
      { slug: 'cpp-ch-2', title: 'Object-Oriented C++', order: 2, prerequisiteSlug: 'cpp-ch-1' },
      { slug: 'cpp-ch-3', title: 'Standard Template Library (STL)', order: 3, prerequisiteSlug: 'cpp-ch-2' },
    ],
    lessons: [
      { slug: 'cpp-l-1', chapterSlug: 'cpp-ch-1', chapterTitle: 'C++ Fundamentals', order: 1, title: 'cin, cout & Namespaces', duration: '15 min' },
      { slug: 'cpp-l-2', chapterSlug: 'cpp-ch-1', chapterTitle: 'C++ Fundamentals', order: 2, title: 'References vs Pointers', duration: '20 min' },
      { slug: 'cpp-l-3', chapterSlug: 'cpp-ch-2', chapterTitle: 'Object-Oriented C++', order: 3, title: 'Classes, Constructors & Destructors', duration: '25 min' },
      { slug: 'cpp-l-4', chapterSlug: 'cpp-ch-2', chapterTitle: 'Object-Oriented C++', order: 4, title: 'Virtual Functions & Polymorphism', duration: '30 min' },
      { slug: 'cpp-l-5', chapterSlug: 'cpp-ch-3', chapterTitle: 'Standard Template Library (STL)', order: 5, title: 'Vectors, Pairs & Iterators', duration: '25 min' },
      { slug: 'cpp-l-6', chapterSlug: 'cpp-ch-3', chapterTitle: 'Standard Template Library (STL)', order: 6, title: 'Maps, Sets & Priority Queues', duration: '30 min' },
    ],
  },
  {
    slug: 'java',
    title: 'Java',
    category: 'Enterprise & OOP',
    difficulty: 'Beginner',
    duration: '32 hours',
    description:
      'Complete Java Programming roadmap from Hello World and loops to OOP, Exception Handling, Collections, and File Handling.',
    objectives: [
      'Master Java syntax, data types, operators, and control structures',
      'Build pattern logic, reusable methods, and array algorithms',
      'Design maintainable software using OOP principles',
      'Handle runtime errors, Collections Framework, and File I/O',
    ],
    chapters: [
      { slug: 'java-ch-1', title: 'Introduction to Java', order: 1, prerequisiteSlug: null },
      { slug: 'java-ch-2', title: 'Variables and Data Types', order: 2, prerequisiteSlug: 'java-ch-1' },
      { slug: 'java-ch-3', title: 'Operators', order: 3, prerequisiteSlug: 'java-ch-2' },
      { slug: 'java-ch-4', title: 'Conditional Statements', order: 4, prerequisiteSlug: 'java-ch-3' },
      { slug: 'java-ch-5', title: 'Loops', order: 5, prerequisiteSlug: 'java-ch-4' },
      { slug: 'java-ch-6', title: 'Patterns', order: 6, prerequisiteSlug: 'java-ch-5' },
      { slug: 'java-ch-7', title: 'Methods', order: 7, prerequisiteSlug: 'java-ch-6' },
      { slug: 'java-ch-8', title: 'Arrays', order: 8, prerequisiteSlug: 'java-ch-7' },
      { slug: 'java-ch-9', title: 'OOP Concepts', order: 9, prerequisiteSlug: 'java-ch-8' },
      { slug: 'java-ch-10', title: 'Exception Handling', order: 10, prerequisiteSlug: 'java-ch-9' },
      { slug: 'java-ch-11', title: 'Collections', order: 11, prerequisiteSlug: 'java-ch-10' },
      { slug: 'java-ch-12', title: 'File Handling', order: 12, prerequisiteSlug: 'java-ch-11' },
    ],
    lessons: [
      {
        slug: 'java-l-1',
        chapterSlug: 'java-ch-1',
        chapterTitle: 'Introduction to Java',
        order: 1,
        title: 'JVM, JRE, JDK & First Java Program',
        duration: '15 min',
        explanation:
          'Java is a platform-independent, object-oriented programming language. You write human-readable source code (.java), the Java compiler (javac) converts it into bytecode (.class), and the Java Virtual Machine (JVM) executes that bytecode on any operating system.',
        syntax: 'public class ClassName {\n    public static void main(String[] args) {\n        // Code to execute\n    }\n}',
        codeExample: 'public class HelloCodePath {\n    public static void main(String[] args) {\n        System.out.println("Welcome to CodePath Java!");\n    }\n}',
        output: 'Welcome to CodePath Java!',
        practicalExample: 'Every Android app and Spring Boot microservice starts with a Java class.',
        keyPoints: ['JDK includes compiler and tools.', 'JRE provides JVM to run Java apps.', 'Class name must match file name.'],
        practiceQuestions: [
          { question: 'Which component executes compiled Java bytecode?', options: ['JDK', 'JVM', 'javac', 'JAR'], answerIndex: 1 },
        ],
      },
      { slug: 'java-l-2', chapterSlug: 'java-ch-1', chapterTitle: 'Introduction to Java', order: 2, title: 'Compiling and Running Java Code', duration: '15 min' },
      { slug: 'java-l-3', chapterSlug: 'java-ch-2', chapterTitle: 'Variables and Data Types', order: 3, title: 'Primitive Data Types & Type Casting', duration: '20 min' },
      { slug: 'java-l-4', chapterSlug: 'java-ch-2', chapterTitle: 'Variables and Data Types', order: 4, title: 'Taking User Input with Scanner', duration: '15 min' },
      { slug: 'java-l-5', chapterSlug: 'java-ch-3', chapterTitle: 'Operators', order: 5, title: 'Arithmetic, Relational & Logical Operators', duration: '20 min' },
      { slug: 'java-l-6', chapterSlug: 'java-ch-4', chapterTitle: 'Conditional Statements', order: 6, title: 'if-else, nested if & switch-case', duration: '20 min' },
      { slug: 'java-l-7', chapterSlug: 'java-ch-5', chapterTitle: 'Loops', order: 7, title: 'for, while & do-while Loops', duration: '25 min' },
      { slug: 'java-l-8', chapterSlug: 'java-ch-6', chapterTitle: 'Patterns', order: 8, title: 'Nested Loops & Star/Number Patterns', duration: '25 min' },
      { slug: 'java-l-9', chapterSlug: 'java-ch-7', chapterTitle: 'Methods', order: 9, title: 'Method Parameters, Return & Overloading', duration: '25 min' },
      { slug: 'java-l-10', chapterSlug: 'java-ch-8', chapterTitle: 'Arrays', order: 10, title: '1D & 2D Arrays in Java', duration: '25 min' },
      { slug: 'java-l-11', chapterSlug: 'java-ch-9', chapterTitle: 'OOP Concepts', order: 11, title: 'Classes, Objects & Inheritance', duration: '30 min' },
      { slug: 'java-l-12', chapterSlug: 'java-ch-10', chapterTitle: 'Exception Handling', order: 12, title: 'try-catch-finally & Custom Exceptions', duration: '20 min' },
      { slug: 'java-l-13', chapterSlug: 'java-ch-11', chapterTitle: 'Collections', order: 13, title: 'ArrayList, HashMap & HashSet', duration: '30 min' },
      { slug: 'java-l-14', chapterSlug: 'java-ch-12', chapterTitle: 'File Handling', order: 14, title: 'Reading and Writing Files in Java', duration: '25 min' },
    ],
  },
  {
    slug: 'python',
    title: 'Python',
    category: 'General Purpose & AI',
    difficulty: 'Beginner',
    duration: '22 hours',
    description: 'Learn Python from scratch with clean syntax, lists, dictionaries, functions, OOP, and real-world scripting.',
    objectives: ['Write Pythonic code using lists, tuples, sets, and dictionaries', 'Build reusable functions and modules', 'Apply OOP and file handling'],
    chapters: [
      { slug: 'py-ch-1', title: 'Python Basics', order: 1, prerequisiteSlug: null },
      { slug: 'py-ch-2', title: 'Data Structures & Functions', order: 2, prerequisiteSlug: 'py-ch-1' },
    ],
    lessons: [
      { slug: 'py-l-1', chapterSlug: 'py-ch-1', chapterTitle: 'Python Basics', order: 1, title: 'Variables, Strings & f-strings', duration: '15 min' },
      { slug: 'py-l-2', chapterSlug: 'py-ch-1', chapterTitle: 'Python Basics', order: 2, title: 'Conditionals & Loops in Python', duration: '20 min' },
      { slug: 'py-l-3', chapterSlug: 'py-ch-2', chapterTitle: 'Data Structures & Functions', order: 3, title: 'Lists, Tuples & Dictionaries', duration: '25 min' },
      { slug: 'py-l-4', chapterSlug: 'py-ch-2', chapterTitle: 'Data Structures & Functions', order: 4, title: 'Functions, *args & Lambda', duration: '20 min' },
    ],
  },
  {
    slug: 'html-css',
    title: 'HTML and CSS',
    category: 'Web Foundations',
    difficulty: 'Beginner',
    duration: '16 hours',
    description: 'Design semantic, accessible, and responsive websites with modern HTML5, Flexbox, CSS Grid, and animations.',
    objectives: ['Structure pages using semantic HTML5', 'Create responsive layouts with Flexbox and Grid', 'Style accessible forms and cards'],
    chapters: [
      { slug: 'hc-ch-1', title: 'Semantic HTML5', order: 1, prerequisiteSlug: null },
      { slug: 'hc-ch-2', title: 'Modern CSS Layouts', order: 2, prerequisiteSlug: 'hc-ch-1' },
    ],
    lessons: [
      { slug: 'hc-l-1', chapterSlug: 'hc-ch-1', chapterTitle: 'Semantic HTML5', order: 1, title: 'HTML Document Structure & Tags', duration: '15 min' },
      { slug: 'hc-l-2', chapterSlug: 'hc-ch-1', chapterTitle: 'Semantic HTML5', order: 2, title: 'Accessible Forms & Tables', duration: '20 min' },
      { slug: 'hc-l-3', chapterSlug: 'hc-ch-2', chapterTitle: 'Modern CSS Layouts', order: 3, title: 'Box Model & Flexbox', duration: '25 min' },
      { slug: 'hc-l-4', chapterSlug: 'hc-ch-2', chapterTitle: 'Modern CSS Layouts', order: 4, title: 'CSS Grid & Media Queries', duration: '25 min' },
    ],
  },
  {
    slug: 'javascript',
    title: 'JavaScript',
    category: 'Web Programming',
    difficulty: 'Intermediate',
    duration: '26 hours',
    description: 'Master modern ES6+ JavaScript, DOM manipulation, asynchronous programming with Promises/async-await, and fetch APIs.',
    objectives: ['Understand closures, scope, and ES6+ syntax', 'Manipulate DOM events cleanly', 'Build async workflows with async/await'],
    chapters: [
      { slug: 'js-ch-1', title: 'Modern JS Core', order: 1, prerequisiteSlug: null },
      { slug: 'js-ch-2', title: 'DOM & Async JS', order: 2, prerequisiteSlug: 'js-ch-1' },
    ],
    lessons: [
      { slug: 'js-l-1', chapterSlug: 'js-ch-1', chapterTitle: 'Modern JS Core', order: 1, title: 'let, const, Arrow Functions & Destructuring', duration: '20 min' },
      { slug: 'js-l-2', chapterSlug: 'js-ch-1', chapterTitle: 'Modern JS Core', order: 2, title: 'Array Methods: map, filter, reduce', duration: '25 min' },
      { slug: 'js-l-3', chapterSlug: 'js-ch-2', chapterTitle: 'DOM & Async JS', order: 3, title: 'DOM Events & Event Delegation', duration: '20 min' },
      { slug: 'js-l-4', chapterSlug: 'js-ch-2', chapterTitle: 'DOM & Async JS', order: 4, title: 'Promises, async/await & Fetch API', duration: '30 min' },
    ],
  },
  {
    slug: 'react',
    title: 'React.js',
    category: 'Frontend Frameworks',
    difficulty: 'Intermediate',
    duration: '24 hours',
    description: 'Build interactive single-page applications using React components, props, hooks, context API, and React Router.',
    objectives: ['Think in React components', 'Manage state with useState and useEffect', 'Build multi-page apps with React Router'],
    chapters: [
      { slug: 'react-ch-1', title: 'Components & State', order: 1, prerequisiteSlug: null },
      { slug: 'react-ch-2', title: 'Hooks & Routing', order: 2, prerequisiteSlug: 'react-ch-1' },
    ],
    lessons: [
      { slug: 'react-l-1', chapterSlug: 'react-ch-1', chapterTitle: 'Components & State', order: 1, title: 'JSX, Components & Props', duration: '20 min' },
      { slug: 'react-l-2', chapterSlug: 'react-ch-1', chapterTitle: 'Components & State', order: 2, title: 'useState & Controlled Inputs', duration: '25 min' },
      { slug: 'react-l-3', chapterSlug: 'react-ch-2', chapterTitle: 'Hooks & Routing', order: 3, title: 'useEffect & Data Fetching', duration: '25 min' },
      { slug: 'react-l-4', chapterSlug: 'react-ch-2', chapterTitle: 'Hooks & Routing', order: 4, title: 'React Router & Context API', duration: '30 min' },
    ],
  },
  {
    slug: 'dsa',
    title: 'Data Structures and Algorithms',
    category: 'Problem Solving & Interviews',
    difficulty: 'Advanced',
    duration: '36 hours',
    description: 'Crack coding interviews by mastering time/space complexity, linked lists, stacks, queues, trees, graphs, and dynamic programming.',
    objectives: ['Analyze Big-O complexity', 'Implement linear & tree data structures', 'Solve DP and graph challenges'],
    chapters: [
      { slug: 'dsa-ch-1', title: 'Complexity & Linear Structures', order: 1, prerequisiteSlug: null },
      { slug: 'dsa-ch-2', title: 'Trees, Graphs & DP', order: 2, prerequisiteSlug: 'dsa-ch-1' },
    ],
    lessons: [
      { slug: 'dsa-l-1', chapterSlug: 'dsa-ch-1', chapterTitle: 'Complexity & Linear Structures', order: 1, title: 'Big-O Notation & Asymptotic Analysis', duration: '25 min' },
      { slug: 'dsa-l-2', chapterSlug: 'dsa-ch-1', chapterTitle: 'Complexity & Linear Structures', order: 2, title: 'Two Pointers & Sliding Window', duration: '30 min' },
      { slug: 'dsa-l-3', chapterSlug: 'dsa-ch-2', chapterTitle: 'Trees, Graphs & DP', order: 3, title: 'Binary Trees, BFS & DFS', duration: '35 min' },
      { slug: 'dsa-l-4', chapterSlug: 'dsa-ch-2', chapterTitle: 'Trees, Graphs & DP', order: 4, title: 'Introduction to Dynamic Programming', duration: '35 min' },
    ],
  },
  {
    slug: 'mern',
    title: 'MERN Stack Development',
    category: 'Full-Stack Engineering',
    difficulty: 'Advanced',
    duration: '40 hours',
    description: 'Build and deploy production-ready full-stack web apps with MongoDB, Express.js, React.js, and Node.js.',
    objectives: ['Design RESTful APIs with Express', 'Model data in MongoDB with Mongoose', 'Implement JWT auth and connect React'],
    chapters: [
      { slug: 'mern-ch-1', title: 'Backend with Node & Express', order: 1, prerequisiteSlug: null },
      { slug: 'mern-ch-2', title: 'Full-Stack Integration', order: 2, prerequisiteSlug: 'mern-ch-1' },
    ],
    lessons: [
      { slug: 'mern-l-1', chapterSlug: 'mern-ch-1', chapterTitle: 'Backend with Node & Express', order: 1, title: 'Express Routing & Middleware', duration: '25 min' },
      { slug: 'mern-l-2', chapterSlug: 'mern-ch-1', chapterTitle: 'Backend with Node & Express', order: 2, title: 'Mongoose Schemas & CRUD APIs', duration: '30 min' },
      { slug: 'mern-l-3', chapterSlug: 'mern-ch-2', chapterTitle: 'Full-Stack Integration', order: 3, title: 'JWT Auth & Protected Routes', duration: '30 min' },
      { slug: 'mern-l-4', chapterSlug: 'mern-ch-2', chapterTitle: 'Full-Stack Integration', order: 4, title: 'Connecting React with Axios', duration: '25 min' },
    ],
  },
];

const PROBLEMS_SEED = [
  {
    slug: 'two-sum-indices',
    title: 'Two Sum Indices',
    language: 'JavaScript',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    description: 'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target.',
    inputFormat: 'nums: number[], target: number',
    outputFormat: 'number[] (two indices)',
    sampleInput: 'nums = [2, 7, 11, 15], target = 9',
    sampleOutput: '[0, 1]',
    constraints: ['2 <= nums.length <= 10^4', 'Exactly one valid answer exists'],
    starterCode: 'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}',
    expectedKeywords: ['return', 'for', 'target'],
  },
  {
    slug: 'palindrome-checker',
    title: 'Palindrome String Checker',
    language: 'Python',
    difficulty: 'Easy',
    topic: 'Strings',
    description: 'Write a function is_palindrome(s) that returns True if the given lowercase string reads the same forward and backward, otherwise False.',
    inputFormat: 's: str',
    outputFormat: 'bool',
    sampleInput: 's = "racecar"',
    sampleOutput: 'True',
    constraints: ['1 <= len(s) <= 10^5'],
    starterCode: 'def is_palindrome(s: str) -> bool:\n    left, right = 0, len(s) - 1\n    while left < right:\n        if s[left] != s[right]:\n            return False\n        left += 1\n        right -= 1\n    return True',
    expectedKeywords: ['def', 'return', 'while'],
  },
  {
    slug: 'fizzbuzz-sequence',
    title: 'FizzBuzz Sequence',
    language: 'Java',
    difficulty: 'Easy',
    topic: 'Loops & Conditionals',
    description: 'Print numbers from 1 to n. For multiples of 3 print "Fizz", for multiples of 5 print "Buzz", and for multiples of both 3 and 5 print "FizzBuzz".',
    inputFormat: 'int n',
    outputFormat: 'Sequence of strings/numbers',
    sampleInput: 'n = 5',
    sampleOutput: '1, 2, Fizz, 4, Buzz',
    constraints: ['1 <= n <= 10^4'],
    starterCode: 'public class Solution {\n    public static void fizzBuzz(int n) {\n        for (int i = 1; i <= n; i++) {\n            if (i % 15 == 0) System.out.println("FizzBuzz");\n            else if (i % 3 == 0) System.out.println("Fizz");\n            else if (i % 5 == 0) System.out.println("Buzz");\n            else System.out.println(i);\n        }\n    }\n}',
    expectedKeywords: ['for', 'if', '%'],
  },
  {
    slug: 'max-subarray-kadane',
    title: 'Maximum Subarray Sum (Kadane)',
    language: 'C++',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    description: 'Given an integer array nums, find the contiguous subarray with the largest sum and return its sum.',
    inputFormat: 'vector<int>& nums',
    outputFormat: 'int',
    sampleInput: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
    sampleOutput: '6',
    constraints: ['1 <= nums.length <= 10^5'],
    starterCode: 'int maxSubArray(vector<int>& nums) {\n    int current = nums[0], best = nums[0];\n    for (size_t i = 1; i < nums.size(); ++i) {\n        current = max(nums[i], current + nums[i]);\n        best = max(best, current);\n    }\n    return best;\n}',
    expectedKeywords: ['for', 'max', 'return'],
  },
];

export async function seedDatabase() {
  for (const c of COURSES_SEED) {
    const courseDoc = await Course.findOneAndUpdate(
      { slug: c.slug },
      {
        slug: c.slug,
        title: c.title,
        category: c.category,
        difficulty: c.difficulty,
        duration: c.duration,
        description: c.description,
        objectives: c.objectives,
        chapters: c.chapters,
      },
      { upsert: true, new: true }
    );

    for (const l of c.lessons) {
      await Lesson.findOneAndUpdate(
        { slug: l.slug },
        {
          slug: l.slug,
          course: courseDoc._id,
          chapterSlug: l.chapterSlug,
          chapterTitle: l.chapterTitle,
          order: l.order,
          title: l.title,
          duration: l.duration || '20 min',
          description: l.description || `${l.title} in ${c.title}`,
          explanation:
            l.explanation ||
            `${l.title} is a core concept in ${c.title} (${l.chapterTitle}). Understanding this topic prepares you for upcoming chapters and coding exercises.`,
          syntax: l.syntax || `// ${c.title} — ${l.title}\n// Core pattern and syntax structure`,
          codeExample:
            l.codeExample ||
            `// Example for ${l.title}\nfunction practiceExample() {\n  console.log("Mastering: ${l.title}");\n}\npracticeExample();`,
          output: l.output || `Mastering: ${l.title}`,
          practicalExample:
            l.practicalExample ||
            `Developers apply ${l.title} daily when building ${c.category.toLowerCase()} applications.`,
          keyPoints: l.keyPoints || [
            `Understand the core purpose of ${l.title}.`,
            'Trace each line of the code example carefully.',
            'Complete the practice questions before moving on.',
          ],
          practiceQuestions: l.practiceQuestions || [
            {
              question: `Why is "${l.title}" important in ${c.title}?`,
              options: [
                'It structures logic cleanly and prevents common bugs',
                'It is only used in legacy systems',
                'It replaces all variables automatically',
                'None of the above',
              ],
              answerIndex: 0,
            },
          ],
        },
        { upsert: true, new: true }
      );
    }
  }

  for (const p of PROBLEMS_SEED) {
    await CodingProblem.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true });
  }

  await seedCurriculumEngine();
  await seedReferencesAndBooks();
  console.log('Database seed verified (courses, lessons, coding problems).');
}
