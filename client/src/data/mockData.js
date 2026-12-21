export const COURSES = [
  {
    id: 'c-programming',
    title: 'C Programming',
    category: 'Systems & Foundations',
    difficulty: 'Beginner',
    duration: '18 hours',
    rating: 4.8,
    enrolledCount: 1420,
    description:
      'Build rock-solid programming fundamentals with memory management, pointers, arrays, structures, and file I/O in C.',
    objectives: [
      'Understand variables, data types, operators, and control flow',
      'Master functions, recursion, arrays, and strings',
      'Work confidently with pointers and dynamic memory allocation',
      'Build structured programs using structs and file handling',
    ],
    chapters: [
      {
        id: 'c-ch-1',
        title: 'Introduction & Basics',
        prerequisite: null,
        lessons: [
          { id: 'c-l-1', title: 'Setting Up C & First Program', duration: '15 min' },
          { id: 'c-l-2', title: 'Variables, Constants & Data Types', duration: '20 min' },
        ],
      },
      {
        id: 'c-ch-2',
        title: 'Control Flow & Loops',
        prerequisite: 'c-ch-1',
        lessons: [
          { id: 'c-l-3', title: 'if-else & switch Statements', duration: '20 min' },
          { id: 'c-l-4', title: 'for, while, and do-while Loops', duration: '25 min' },
        ],
      },
      {
        id: 'c-ch-3',
        title: 'Pointers & Memory',
        prerequisite: 'c-ch-2',
        lessons: [
          { id: 'c-l-5', title: 'Understanding Pointers & Addresses', duration: '30 min' },
          { id: 'c-l-6', title: 'malloc, calloc & free', duration: '25 min' },
        ],
      },
    ],
  },
  {
    id: 'cpp',
    title: 'C++',
    category: 'Object-Oriented & Competitive',
    difficulty: 'Intermediate',
    duration: '24 hours',
    rating: 4.9,
    enrolledCount: 1850,
    description:
      'Learn modern C++ from syntax basics to Object-Oriented Programming and the Standard Template Library (STL).',
    objectives: [
      'Write clean C++ using references, namespaces, and I/O streams',
      'Design classes, inheritance, polymorphism, and encapsulation',
      'Solve algorithmic problems faster using STL vectors, maps, and sets',
    ],
    chapters: [
      {
        id: 'cpp-ch-1',
        title: 'C++ Fundamentals',
        prerequisite: null,
        lessons: [
          { id: 'cpp-l-1', title: 'cin, cout & Namespaces', duration: '15 min' },
          { id: 'cpp-l-2', title: 'References vs Pointers', duration: '20 min' },
        ],
      },
      {
        id: 'cpp-ch-2',
        title: 'Object-Oriented C++',
        prerequisite: 'cpp-ch-1',
        lessons: [
          { id: 'cpp-l-3', title: 'Classes, Constructors & Destructors', duration: '25 min' },
          { id: 'cpp-l-4', title: 'Virtual Functions & Polymorphism', duration: '30 min' },
        ],
      },
      {
        id: 'cpp-ch-3',
        title: 'Standard Template Library (STL)',
        prerequisite: 'cpp-ch-2',
        lessons: [
          { id: 'cpp-l-5', title: 'Vectors, Pairs & Iterators', duration: '25 min' },
          { id: 'cpp-l-6', title: 'Maps, Sets & Priority Queues', duration: '30 min' },
        ],
      },
    ],
  },
  {
    id: 'java',
    title: 'Java',
    category: 'Enterprise & OOP',
    difficulty: 'Beginner',
    duration: '32 hours',
    rating: 4.9,
    enrolledCount: 2340,
    description:
      'Complete Java Programming roadmap from Hello World and loops to OOP, Exception Handling, Collections, and File Handling.',
    objectives: [
      'Master Java syntax, data types, operators, and control structures',
      'Build pattern logic, reusable methods, and array algorithms',
      'Design maintainable software using OOP principles',
      'Handle runtime errors, Collections Framework, and File I/O',
    ],
    chapters: [
      {
        id: 'java-ch-1',
        title: 'Introduction to Java',
        prerequisite: null,
        lessons: [
          { id: 'java-l-1', title: 'JVM, JRE, JDK & First Java Program', duration: '15 min' },
          { id: 'java-l-2', title: 'Compiling and Running Java Code', duration: '15 min' },
        ],
      },
      {
        id: 'java-ch-2',
        title: 'Variables and Data Types',
        prerequisite: 'java-ch-1',
        lessons: [
          { id: 'java-l-3', title: 'Primitive Data Types & Type Casting', duration: '20 min' },
          { id: 'java-l-4', title: 'Taking User Input with Scanner', duration: '15 min' },
        ],
      },
      {
        id: 'java-ch-3',
        title: 'Operators',
        prerequisite: 'java-ch-2',
        lessons: [
          { id: 'java-l-5', title: 'Arithmetic, Relational & Logical Operators', duration: '20 min' },
        ],
      },
      {
        id: 'java-ch-4',
        title: 'Conditional Statements',
        prerequisite: 'java-ch-3',
        lessons: [
          { id: 'java-l-6', title: 'if-else, nested if & switch-case', duration: '20 min' },
        ],
      },
      {
        id: 'java-ch-5',
        title: 'Loops',
        prerequisite: 'java-ch-4',
        lessons: [
          { id: 'java-l-7', title: 'for, while & do-while Loops', duration: '25 min' },
        ],
      },
      {
        id: 'java-ch-6',
        title: 'Patterns',
        prerequisite: 'java-ch-5',
        lessons: [
          { id: 'java-l-8', title: 'Nested Loops & Star/Number Patterns', duration: '25 min' },
        ],
      },
      {
        id: 'java-ch-7',
        title: 'Methods',
        prerequisite: 'java-ch-6',
        lessons: [
          { id: 'java-l-9', title: 'Method Parameters, Return & Overloading', duration: '25 min' },
        ],
      },
      {
        id: 'java-ch-8',
        title: 'Arrays',
        prerequisite: 'java-ch-7',
        lessons: [
          { id: 'java-l-10', title: '1D & 2D Arrays in Java', duration: '25 min' },
        ],
      },
      {
        id: 'java-ch-9',
        title: 'OOP Concepts',
        prerequisite: 'java-ch-8',
        lessons: [
          { id: 'java-l-11', title: 'Classes, Objects & Inheritance', duration: '30 min' },
        ],
      },
      {
        id: 'java-ch-10',
        title: 'Exception Handling',
        prerequisite: 'java-ch-9',
        lessons: [
          { id: 'java-l-12', title: 'try-catch-finally & Custom Exceptions', duration: '20 min' },
        ],
      },
      {
        id: 'java-ch-11',
        title: 'Collections',
        prerequisite: 'java-ch-10',
        lessons: [
          { id: 'java-l-13', title: 'ArrayList, HashMap & HashSet', duration: '30 min' },
        ],
      },
      {
        id: 'java-ch-12',
        title: 'File Handling',
        prerequisite: 'java-ch-11',
        lessons: [
          { id: 'java-l-14', title: 'Reading and Writing Files in Java', duration: '25 min' },
        ],
      },
    ],
  },
  {
    id: 'python',
    title: 'Python',
    category: 'General Purpose & AI',
    difficulty: 'Beginner',
    duration: '22 hours',
    rating: 4.9,
    enrolledCount: 2890,
    description:
      'Learn Python from scratch with clean syntax, lists, dictionaries, functions, OOP, and real-world scripting.',
    objectives: [
      'Write Pythonic code using lists, tuples, sets, and dictionaries',
      'Build reusable functions, modules, and list comprehensions',
      'Apply OOP and file handling in practical mini-projects',
    ],
    chapters: [
      {
        id: 'py-ch-1',
        title: 'Python Basics',
        prerequisite: null,
        lessons: [
          { id: 'py-l-1', title: 'Variables, Strings & f-strings', duration: '15 min' },
          { id: 'py-l-2', title: 'Conditionals & Loops in Python', duration: '20 min' },
        ],
      },
      {
        id: 'py-ch-2',
        title: 'Data Structures & Functions',
        prerequisite: 'py-ch-1',
        lessons: [
          { id: 'py-l-3', title: 'Lists, Tuples & Dictionaries', duration: '25 min' },
          { id: 'py-l-4', title: 'Functions, *args & Lambda', duration: '20 min' },
        ],
      },
    ],
  },
  {
    id: 'html-css',
    title: 'HTML and CSS',
    category: 'Web Foundations',
    difficulty: 'Beginner',
    duration: '16 hours',
    rating: 4.8,
    enrolledCount: 2150,
    description:
      'Design semantic, accessible, and responsive websites with modern HTML5, Flexbox, CSS Grid, and animations.',
    objectives: [
      'Structure web pages using semantic HTML5 elements',
      'Create responsive layouts with Flexbox and CSS Grid',
      'Style forms, cards, and navigation bars cleanly',
    ],
    chapters: [
      {
        id: 'hc-ch-1',
        title: 'Semantic HTML5',
        prerequisite: null,
        lessons: [
          { id: 'hc-l-1', title: 'HTML Document Structure & Tags', duration: '15 min' },
          { id: 'hc-l-2', title: 'Accessible Forms & Tables', duration: '20 min' },
        ],
      },
      {
        id: 'hc-ch-2',
        title: 'Modern CSS Layouts',
        prerequisite: 'hc-ch-1',
        lessons: [
          { id: 'hc-l-3', title: 'Box Model & Flexbox', duration: '25 min' },
          { id: 'hc-l-4', title: 'CSS Grid & Media Queries', duration: '25 min' },
        ],
      },
    ],
  },
  {
    id: 'javascript',
    title: 'JavaScript',
    category: 'Web Programming',
    difficulty: 'Intermediate',
    duration: '26 hours',
    rating: 4.9,
    enrolledCount: 2610,
    description:
      'Master modern ES6+ JavaScript, DOM manipulation, asynchronous programming with Promises/async-await, and fetch APIs.',
    objectives: [
      'Understand closures, scope, hoisting, and ES6+ syntax',
      'Manipulate the DOM and handle user events cleanly',
      'Build async workflows with Promises, async/await, and Fetch API',
    ],
    chapters: [
      {
        id: 'js-ch-1',
        title: 'Modern JS Core',
        prerequisite: null,
        lessons: [
          { id: 'js-l-1', title: 'let, const, Arrow Functions & Destructuring', duration: '20 min' },
          { id: 'js-l-2', title: 'Array Methods: map, filter, reduce', duration: '25 min' },
        ],
      },
      {
        id: 'js-ch-2',
        title: 'DOM & Async JS',
        prerequisite: 'js-ch-1',
        lessons: [
          { id: 'js-l-3', title: 'DOM Events & Event Delegation', duration: '20 min' },
          { id: 'js-l-4', title: 'Promises, async/await & Fetch API', duration: '30 min' },
        ],
      },
    ],
  },
  {
    id: 'react',
    title: 'React.js',
    category: 'Frontend Frameworks',
    difficulty: 'Intermediate',
    duration: '24 hours',
    rating: 4.9,
    enrolledCount: 1980,
    description:
      'Build interactive single-page applications using React components, props, hooks, context API, and React Router.',
    objectives: [
      'Think in React components and unidirectional data flow',
      'Manage state and side effects with useState and useEffect',
      'Build multi-page apps with React Router and Context API',
    ],
    chapters: [
      {
        id: 'react-ch-1',
        title: 'Components & State',
        prerequisite: null,
        lessons: [
          { id: 'react-l-1', title: 'JSX, Components & Props', duration: '20 min' },
          { id: 'react-l-2', title: 'useState & Controlled Inputs', duration: '25 min' },
        ],
      },
      {
        id: 'react-ch-2',
        title: 'Hooks & Routing',
        prerequisite: 'react-ch-1',
        lessons: [
          { id: 'react-l-3', title: 'useEffect & Data Fetching', duration: '25 min' },
          { id: 'react-l-4', title: 'React Router & Context API', duration: '30 min' },
        ],
      },
    ],
  },
  {
    id: 'dsa',
    title: 'Data Structures and Algorithms',
    category: 'Problem Solving & Interviews',
    difficulty: 'Advanced',
    duration: '36 hours',
    rating: 4.9,
    enrolledCount: 1740,
    description:
      'Crack coding interviews by mastering time/space complexity, linked lists, stacks, queues, trees, graphs, and dynamic programming.',
    objectives: [
      'Analyze algorithms using Big-O time and space complexity',
      'Implement arrays, linked lists, stacks, queues, and hash tables',
      'Solve tree, graph, and dynamic programming challenges',
    ],
    chapters: [
      {
        id: 'dsa-ch-1',
        title: 'Complexity & Linear Structures',
        prerequisite: null,
        lessons: [
          { id: 'dsa-l-1', title: 'Big-O Notation & Asymptotic Analysis', duration: '25 min' },
          { id: 'dsa-l-2', title: 'Two Pointers & Sliding Window', duration: '30 min' },
        ],
      },
      {
        id: 'dsa-ch-2',
        title: 'Trees, Graphs & DP',
        prerequisite: 'dsa-ch-1',
        lessons: [
          { id: 'dsa-l-3', title: 'Binary Trees, BFS & DFS', duration: '35 min' },
          { id: 'dsa-l-4', title: 'Introduction to Dynamic Programming', duration: '35 min' },
        ],
      },
    ],
  },
  {
    id: 'mern',
    title: 'MERN Stack Development',
    category: 'Full-Stack Engineering',
    difficulty: 'Advanced',
    duration: '40 hours',
    rating: 4.8,
    enrolledCount: 1620,
    description:
      'Build and deploy production-ready full-stack web apps with MongoDB, Express.js, React.js, and Node.js.',
    objectives: [
      'Design RESTful APIs with Node.js and Express.js',
      'Model relational and embedded data in MongoDB with Mongoose',
      'Implement JWT authentication and connect React frontends',
    ],
    chapters: [
      {
        id: 'mern-ch-1',
        title: 'Backend with Node & Express',
        prerequisite: null,
        lessons: [
          { id: 'mern-l-1', title: 'Express Routing & Middleware', duration: '25 min' },
          { id: 'mern-l-2', title: 'Mongoose Schemas & CRUD APIs', duration: '30 min' },
        ],
      },
      {
        id: 'mern-ch-2',
        title: 'Full-Stack Integration',
        prerequisite: 'mern-ch-1',
        lessons: [
          { id: 'mern-l-3', title: 'JWT Auth & Protected Routes', duration: '30 min' },
          { id: 'mern-l-4', title: 'Connecting React with Axios', duration: '25 min' },
        ],
      },
    ],
  },
];

export const LESSON_CONTENT = {
  'java-l-1': {
    courseId: 'java',
    courseTitle: 'Java',
    chapterTitle: 'Introduction to Java',
    title: 'JVM, JRE, JDK & First Java Program',
    explanation:
      'Java is a platform-independent, object-oriented programming language. You write human-readable source code (.java), the Java compiler (javac) converts it into bytecode (.class), and the Java Virtual Machine (JVM) executes that bytecode on any operating system.',
    syntax: `public class ClassName {
    public static void main(String[] args) {
        // Code to execute
    }
}`,
    codeExample: `public class HelloCodePath {
    public static void main(String[] args) {
        System.out.println("Welcome to CodePath Java!");
        System.out.println("Learn smarter. Code better.");
    }
}`,
    output: `Welcome to CodePath Java!
Learn smarter. Code better.`,
    practicalExample:
      'Every Android app, enterprise banking backend, and Spring Boot microservice starts with a Java class and a main entry point or framework-managed class.',
    keyPoints: [
      'JDK (Java Development Kit) includes the compiler and tools to build Java apps.',
      'JRE (Java Runtime Environment) provides libraries and JVM to run Java programs.',
      'The file name must match the public class name (e.g., HelloCodePath.java).',
      'System.out.println() prints text followed by a new line.',
    ],
    practiceQuestions: [
      {
        question: 'Which component executes compiled Java bytecode?',
        options: ['JDK', 'JVM', 'javac', 'JAR'],
        answerIndex: 1,
      },
      {
        question: 'What is the extension of a compiled Java bytecode file?',
        options: ['.java', '.exe', '.class', '.js'],
        answerIndex: 2,
      },
    ],
  },
  'java-l-3': {
    courseId: 'java',
    courseTitle: 'Java',
    chapterTitle: 'Variables and Data Types',
    title: 'Primitive Data Types & Type Casting',
    explanation:
      'Variables are named containers that store data in memory. Java is statically typed, meaning every variable must declare its type before use. Java has 8 primitive types such as int, double, char, and boolean.',
    syntax: `dataType variableName = value;`,
    codeExample: `public class DataTypesDemo {
    public static void main(String[] args) {
        int age = 20;
        double score = 92.5;
        char grade = 'A';
        boolean isEnrolled = true;

        System.out.println("Age: " + age);
        System.out.println("Score: " + score + ", Grade: " + grade);
        System.out.println("Enrolled: " + isEnrolled);
    }
}`,
    output: `Age: 20
Score: 92.5, Grade: A
Enrolled: true`,
    practicalExample:
      'In a student portal like CodePath, integers store streak counts, doubles store average quiz percentages, and booleans track whether a lesson is completed.',
    keyPoints: [
      'int stores whole numbers; double stores decimal values.',
      'char stores a single Unicode character in single quotes.',
      'boolean stores only true or false.',
      'Widening casting (int -> double) happens automatically; narrowing requires explicit (int).',
    ],
    practiceQuestions: [
      {
        question: 'Which data type is best for storing a true/false flag?',
        options: ['int', 'char', 'boolean', 'String'],
        answerIndex: 2,
      },
    ],
  },
  'py-l-1': {
    courseId: 'python',
    courseTitle: 'Python',
    chapterTitle: 'Python Basics',
    title: 'Variables, Strings & f-strings',
    explanation:
      'Python is dynamically typed—you do not need to declare variable types explicitly. Strings can be formatted cleanly using f-strings by prefixing the string with f and placing expressions inside curly braces {}.',
    syntax: `name = "value"
print(f"Hello, {name}!")`,
    codeExample: `student = "Piyush"
streak = 7
accuracy = 91.4

print(f"Student: {student}")
print(f"Current Streak: {streak} days | Accuracy: {accuracy}%")`,
    output: `Student: Piyush
Current Streak: 7 days | Accuracy: 91.4%`,
    practicalExample:
      'f-strings are used everywhere in Python backends, CLI tools, and AI prompt templates to build clean, readable dynamic text.',
    keyPoints: [
      'Python infers the variable type at runtime.',
      'Variable names use snake_case by convention.',
      'f-strings evaluate expressions inside {} at runtime.',
    ],
    practiceQuestions: [
      {
        question: 'What is the output of print(f"{2 + 3}")?',
        options: ['2 + 3', '5', '{2 + 3}', 'Error'],
        answerIndex: 1,
      },
    ],
  },
};

export function getLessonById(lessonId) {
  if (LESSON_CONTENT[lessonId]) {
    return LESSON_CONTENT[lessonId];
  }
  for (const course of COURSES) {
    for (const chapter of course.chapters) {
      const found = chapter.lessons.find((l) => l.id === lessonId);
      if (found) {
        return {
          courseId: course.id,
          courseTitle: course.title,
          chapterTitle: chapter.title,
          title: found.title,
          explanation: `${found.title} is a core concept in ${course.title} (${chapter.title}). Understanding this topic helps you write cleaner, more reliable programs and prepares you for upcoming chapters.`,
          syntax: `// ${course.title} — ${found.title}\n// Core pattern and syntax structure`,
          codeExample: `// Example for ${found.title}\nfunction practiceExample() {\n  const topic = "${found.title}";\n  console.log("Mastering:", topic);\n}\npracticeExample();`,
          output: `Mastering: ${found.title}`,
          practicalExample: `Developers apply ${found.title} daily when building real-world ${course.category.toLowerCase()} applications.`,
          keyPoints: [
            `Understand the core purpose of ${found.title}.`,
            'Trace each line of the code example carefully.',
            'Complete the practice questions below before moving to the next lesson.',
          ],
          practiceQuestions: [
            {
              question: `Why is "${found.title}" important in ${course.title}?`,
              options: [
                'It structures logic cleanly and prevents common bugs',
                'It is only used in legacy browsers',
                'It replaces all variables automatically',
                'None of the above',
              ],
              answerIndex: 0,
            },
          ],
        };
      }
    }
  }
  return null;
}

export const CODING_PROBLEMS = [
  {
    id: 'cp-1',
    title: 'Two Sum Indices',
    language: 'JavaScript',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    description:
      'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target.',
    exampleInput: 'nums = [2, 7, 11, 15], target = 9',
    exampleOutput: '[0, 1]',
    constraints: ['2 <= nums.length <= 10^4', 'Exactly one valid answer exists'],
    starterCode: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
    expectedKeywords: ['return', 'for', 'target'],
  },
  {
    id: 'cp-2',
    title: 'Palindrome String Checker',
    language: 'Python',
    difficulty: 'Easy',
    topic: 'Strings',
    description:
      'Write a function is_palindrome(s) that returns True if the given lowercase string reads the same forward and backward, otherwise False.',
    exampleInput: 's = "racecar"',
    exampleOutput: 'True',
    constraints: ['1 <= len(s) <= 10^5', 'Contains only lowercase English letters'],
    starterCode: `def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True`,
    expectedKeywords: ['def', 'return', 'while'],
  },
  {
    id: 'cp-3',
    title: 'FizzBuzz Sequence',
    language: 'Java',
    difficulty: 'Easy',
    topic: 'Loops & Conditionals',
    description:
      'Print numbers from 1 to n. For multiples of 3 print "Fizz", for multiples of 5 print "Buzz", and for multiples of both 3 and 5 print "FizzBuzz".',
    exampleInput: 'n = 5',
    exampleOutput: '1, 2, Fizz, 4, Buzz',
    constraints: ['1 <= n <= 10^4'],
    starterCode: `public class Solution {
    public static void fizzBuzz(int n) {
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) System.out.println("FizzBuzz");
            else if (i % 3 == 0) System.out.println("Fizz");
            else if (i % 5 == 0) System.out.println("Buzz");
            else System.out.println(i);
        }
    }
}`,
    expectedKeywords: ['for', 'if', '%'],
  },
  {
    id: 'cp-4',
    title: 'Maximum Subarray Sum (Kadane)',
    language: 'C++',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    description:
      'Given an integer array nums, find the contiguous subarray with the largest sum and return its sum.',
    exampleInput: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
    exampleOutput: '6',
    constraints: ['1 <= nums.length <= 10^5'],
    starterCode: `int maxSubArray(vector<int>& nums) {
    int current = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); ++i) {
        current = max(nums[i], current + nums[i]);
        best = max(best, current);
    }
    return best;
}`,
    expectedKeywords: ['for', 'max', 'return'],
  },
];

export const QUIZ_BANK = [
  {
    id: 'q1',
    language: 'Java',
    topic: 'OOP Concepts',
    difficulty: 'Beginner',
    type: 'Conceptual',
    question: 'Which OOP principle allows a subclass to provide a specific implementation of a method already defined in its parent class?',
    options: ['Encapsulation', 'Method Overriding', 'Abstraction', 'Constructor Chaining'],
    correctAnswer: 1,
    explanation: 'Method overriding lets a child class redefine an inherited method from its superclass with the same signature.',
  },
  {
    id: 'q2',
    language: 'Java',
    topic: 'Loops',
    difficulty: 'Beginner',
    type: 'Output Prediction',
    question: 'What is the output of:\nfor (int i = 1; i <= 3; i++) { System.out.print(i * 2 + " "); }',
    options: ['1 2 3', '2 4 6', '2 4', '1 3 5'],
    correctAnswer: 1,
    explanation: 'i takes values 1, 2, and 3, so i * 2 prints 2, 4, and 6 separated by spaces.',
  },
  {
    id: 'q3',
    language: 'Python',
    topic: 'Data Structures',
    difficulty: 'Beginner',
    type: 'Multiple-choice',
    question: 'Which Python data structure is mutable and preserves insertion order?',
    options: ['tuple', 'list', 'frozenset', 'int'],
    correctAnswer: 1,
    explanation: 'Python lists are mutable sequences that maintain insertion order.',
  },
  {
    id: 'q4',
    language: 'JavaScript',
    topic: 'Async JS',
    difficulty: 'Intermediate',
    type: 'Debugging',
    question: 'Why does `const data = fetch(url); console.log(data.json());` throw a TypeError?',
    options: [
      'fetch() returns a Promise, not the Response object directly',
      'fetch() only works in Node.js',
      'console.log cannot print JSON',
      'url must be an array',
    ],
    correctAnswer: 0,
    explanation: 'fetch() is asynchronous and returns a Promise<Response>. You must await fetch(url) before calling .json().',
  },
  {
    id: 'q5',
    language: 'C++',
    topic: 'Pointers & References',
    difficulty: 'Intermediate',
    type: 'Logical',
    question: 'What is a key difference between a C++ reference and a pointer?',
    options: [
      'A reference cannot be null and must be initialized when declared',
      'A pointer cannot be reassigned',
      'A reference uses more memory than a class',
      'Pointers only work for integers',
    ],
    correctAnswer: 0,
    explanation: 'In C++, references must be bound to a valid object at initialization and cannot be reseated or null.',
  },
  {
    id: 'q6',
    language: 'React.js',
    topic: 'Hooks',
    difficulty: 'Intermediate',
    type: 'Code-based',
    question: 'In React, what happens if you pass an empty dependency array `[]` to `useEffect(fn, [])`?',
    options: [
      'The effect runs on every single render',
      'The effect runs only once after the initial mount',
      'The effect never runs',
      'React throws a syntax error',
    ],
    correctAnswer: 1,
    explanation: 'An empty dependency array tells React the effect depends on no reactive values, so it runs once on mount.',
  },
  {
    id: 'q7',
    language: 'Data Structures and Algorithms',
    topic: 'Complexity',
    difficulty: 'Advanced',
    type: 'Logical',
    question: 'What is the worst-case time complexity of Binary Search on a sorted array of N elements?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
    correctAnswer: 1,
    explanation: 'Binary Search halves the search space on each comparison, yielding O(log N) worst-case time.',
  },
];

export const WEEKLY_ACTIVITY_DATA = [
  { day: 'Mon', hours: 1.5, lessons: 2 },
  { day: 'Tue', hours: 2.1, lessons: 3 },
  { day: 'Wed', hours: 1.2, lessons: 1 },
  { day: 'Thu', hours: 2.8, lessons: 4 },
  { day: 'Fri', hours: 2.0, lessons: 2 },
  { day: 'Sat', hours: 3.4, lessons: 5 },
  { day: 'Sun', hours: 2.5, lessons: 3 },
];

export const TOPIC_MASTERY_DATA = [
  { topic: 'Java Basics', score: 92 },
  { topic: 'Control Flow', score: 88 },
  { topic: 'Python Lists', score: 85 },
  { topic: 'JS Async', score: 74 },
  { topic: 'DSA Trees', score: 62 },
  { topic: 'Pointers', score: 58 },
];
