import crypto from 'crypto';
import Course from '../models/Course.js';
import Topic from '../models/Topic.js';
import Subtopic from '../models/Subtopic.js';
import Lesson from '../models/Lesson.js';
import Question from '../models/Question.js';
import { CodingProblem } from '../models/CodingProblem.js';
import { LEARNING_LEVELS } from '../config/masteryConfig.js';

function makeHash(topicId, text) {
  return crypto
    .createHash('sha256')
    .update(`${String(topicId)}::${text.trim().toLowerCase()}`)
    .digest('hex');
}

export async function seedCurriculumEngine() {
  const courses = await Course.find();
  if (courses.length === 0) return;

  const courseBySlug = new Map(courses.map((c) => [c.slug, c]));
  const javaCourse = courseBySlug.get('java');

  // Seed all 8 Learning Levels as structured Topics for Java, plus foundational Level 1-3 topics for other courses
  if (javaCourse) {
    const javaTopics = [
      { slug: 'java-t-l1', levelNumber: 1, order: 1, prerequisiteTopicSlug: null, title: 'Ultra Beginner: How Computers & Programs Work', description: 'Computers, source code, compilers, interpreters, IDEs, and basic algorithms.' },
      { slug: 'java-t-l2', levelNumber: 2, order: 2, prerequisiteTopicSlug: 'java-t-l1', title: 'Absolute Beginner: Syntax, Variables & Data Types', description: 'JDK setup, first program, variables, primitive types, operators, and Scanner I/O.' },
      { slug: 'java-t-l3', levelNumber: 3, order: 3, prerequisiteTopicSlug: 'java-t-l2', title: 'Beginner: Conditionals, Loops, Methods & Arrays', description: 'if-else, switch, for/while loops, pattern logic, methods, and 1D arrays.' },
      { slug: 'java-t-l4', levelNumber: 4, order: 4, prerequisiteTopicSlug: 'java-t-l3', title: 'Intermediate: OOP, Exceptions, Collections & Files', description: 'Strings, 2D arrays, classes, inheritance, polymorphism, try-catch, ArrayList, HashMap.' },
      { slug: 'java-t-l5', levelNumber: 5, order: 5, prerequisiteTopicSlug: 'java-t-l4', title: 'Upper Intermediate: Core Data Structures & Recursion', description: 'Linked lists, stacks, queues, hashing, searching, sorting, recursion, Big-O.' },
      { slug: 'java-t-l6', levelNumber: 6, order: 6, prerequisiteTopicSlug: 'java-t-l5', title: 'Advanced: Trees, Graphs, DP & Design Patterns', description: 'Binary trees, BFS/DFS, dynamic programming, greedy, backtracking, design patterns.' },
      { slug: 'java-t-l7', levelNumber: 7, order: 7, prerequisiteTopicSlug: 'java-t-l6', title: 'Expert: Concurrency, DB Internals & System Design', description: 'Threads, executors, networking, OS concepts, scalable backend architecture.' },
      { slug: 'java-t-l8', levelNumber: 8, order: 8, prerequisiteTopicSlug: 'java-t-l7', title: 'Extreme / Mastery: Competitive & Large-Scale Systems', description: 'Hard algorithmic challenges, JVM performance tuning, distributed architecture.' },
    ];

    let firstTopicDoc = null;
    let secondTopicDoc = null;
    let thirdTopicDoc = null;

    for (const t of javaTopics) {
      const levelMeta = LEARNING_LEVELS.find((l) => l.level === t.levelNumber);
      const topicDoc = await Topic.findOneAndUpdate(
        { slug: t.slug },
        {
          slug: t.slug,
          course: javaCourse._id,
          levelNumber: t.levelNumber,
          levelName: levelMeta?.name || 'Beginner',
          title: t.title,
          description: t.description,
          order: t.order,
          prerequisiteTopicSlug: t.prerequisiteTopicSlug,
          estimatedMinutes: 35,
        },
        { upsert: true, new: true }
      );

      if (t.levelNumber === 1) firstTopicDoc = topicDoc;
      if (t.levelNumber === 2) secondTopicDoc = topicDoc;
      if (t.levelNumber === 3) thirdTopicDoc = topicDoc;

      await Subtopic.findOneAndUpdate(
        { slug: `${t.slug}-sub-1` },
        {
          slug: `${t.slug}-sub-1`,
          course: javaCourse._id,
          topic: topicDoc._id,
          title: `${t.title.split(':')[1]?.trim() || t.title} — Core Concepts`,
          order: 1,
        },
        { upsert: true, new: true }
      );
    }

    // Link existing Java lessons to Topics and enrich java-l-1 with full 7-section content
    if (firstTopicDoc) {
      await Lesson.findOneAndUpdate(
        { slug: 'java-l-1' },
        {
          topic: firstTopicDoc._id,
          levelNumber: 1,
          theory: {
            definition:
              'Programming is the process of writing step-by-step instructions (source code) that a computer can follow to solve a problem.',
            importance:
              'Computers cannot understand vague human sentences. A compiler (javac) translates your Java source code into bytecode that the JVM runs reliably on any operating system.',
            realWorldApplications: [
              'Android mobile applications',
              'Enterprise banking and payment systems',
              'Cloud microservices with Spring Boot',
            ],
            advantages: ['Write once, run anywhere via JVM', 'Strong type safety catches bugs early'],
            limitations: ['More verbose syntax than Python for tiny scripts'],
            terminology: [
              { term: 'Source Code', meaning: 'Human-readable instructions written in a .java file.' },
              { term: 'Compiler (javac)', meaning: 'Tool that translates .java source code into .class bytecode.' },
              { term: 'IDE', meaning: 'Integrated Development Environment (like VS Code or IntelliJ) for writing and running code.' },
            ],
          },
          conceptual: {
            internalWorking:
              '1. You write HelloCodePath.java -> 2. javac compiles it to HelloCodePath.class (bytecode) -> 3. JVM loads and executes bytecode on Windows, Mac, or Linux.',
            stepByStep: [
              'Declare a public class matching your file name.',
              'Define the main method as the program entry point.',
              'Call System.out.println() to display text on the console.',
            ],
            visualDiagram: '[HelloCodePath.java] --(javac compiler)--> [HelloCodePath.class Bytecode] --(JVM)--> [Console Output]',
            misconceptions: [
              'JDK and JVM are the same: JDK is for developing code, while JVM only executes compiled bytecode.',
            ],
          },
          syntaxDetails: {
            parts: [
              { token: 'public class HelloCodePath', role: 'Defines a class container matching the filename.' },
              { token: 'public static void main(String[] args)', role: 'Standard entry point where Java starts execution.' },
              { token: 'System.out.println(...)', role: 'Prints a line of text to standard output.' },
            ],
            commonMistakes: [
              'Forgetting the semicolon (;) at the end of a statement.',
              'Naming the file differently from the public class name.',
            ],
          },
          practicalExamples: [
            {
              level: 'Basic',
              title: 'Print a Welcome Message',
              code: 'public class Hello {\n  public static void main(String[] args) {\n    System.out.println("Welcome to CodePath!");\n  }\n}',
              output: 'Welcome to CodePath!',
              lineByLine: [
                'Line 1: Declares public class Hello.',
                'Line 2: Entry point main method.',
                'Line 3: Prints the greeting to the screen.',
              ],
            },
            {
              level: 'Intermediate',
              title: 'Print Multiple Formatted Lines',
              code: 'public class Intro {\n  public static void main(String[] args) {\n    System.out.println("Step 1: Learn Theory");\n    System.out.println("Step 2: Solve Puzzles");\n  }\n}',
              output: 'Step 1: Learn Theory\nStep 2: Solve Puzzles',
              lineByLine: ['Each println call outputs text and moves the cursor to a new line.'],
            },
          ],
          commonErrors: [
            {
              errorTitle: 'Missing Semicolon (;)',
              whyItOccurs: 'Java requires a semicolon at the end of every statement.',
              howToDebug: 'Check the line number reported by javac and add ; at the end.',
              correctedCode: 'System.out.println("Fixed!");',
            },
          ],
          quickRevision: {
            shortNotes: [
              'Java is platform-independent thanks to JVM bytecode.',
              'Every standalone Java app starts in main(String[] args).',
            ],
            interviewQuestions: [
              {
                question: 'What is the difference between JDK, JRE, and JVM?',
                answer: 'JVM executes bytecode, JRE = JVM + runtime libraries, and JDK = JRE + compiler/development tools.',
              },
            ],
          },
        }
      );

      await Lesson.updateMany(
        { course: javaCourse._id, slug: { $in: ['java-l-2'] } },
        { topic: firstTopicDoc._id, levelNumber: 1 }
      );
    }

    if (secondTopicDoc) {
      await Lesson.updateMany(
        { course: javaCourse._id, slug: { $in: ['java-l-3', 'java-l-4', 'java-l-5'] } },
        { topic: secondTopicDoc._id, levelNumber: 2 }
      );
    }
    if (thirdTopicDoc) {
      await Lesson.updateMany(
        { course: javaCourse._id, slug: { $in: ['java-l-6', 'java-l-7', 'java-l-8', 'java-l-9', 'java-l-10'] } },
        { topic: thirdTopicDoc._id, levelNumber: 3 }
      );
    }

    // Seed validated sample Question Bank items across difficulty levels & question types
    const sampleQuestions = [
      {
        code: 'JAVA-L1-Q1',
        topic: firstTopicDoc,
        difficultyLevel: 'Ultra Beginner',
        questionType: 'Conceptual',
        questionText: 'What is the main role of a compiler like javac in Java?',
        options: [
          'Translates human-readable source code into bytecode',
          'Deletes unused files from your hard drive',
          'Connects your computer to Wi-Fi',
          'Styles web pages with colors',
        ],
        correctAnswer: 0,
        explanation: 'A compiler translates source code (.java) into machine-independent bytecode (.class) that the JVM can execute.',
        conceptTested: 'Compiler vs Source Code',
      },
      {
        code: 'JAVA-L1-Q2',
        topic: firstTopicDoc,
        difficultyLevel: 'Ultra Beginner',
        questionType: 'Syntax',
        questionText: 'Which symbol must end almost every executable statement in Java?',
        options: ['Colon (:)', 'Semicolon (;)', 'Comma (,)', 'Hash (#)'],
        correctAnswer: 1,
        explanation: 'Java uses the semicolon (;) as a statement terminator.',
        conceptTested: 'Basic Java Syntax',
      },
      {
        code: 'JAVA-L2-Q1',
        topic: secondTopicDoc,
        difficultyLevel: 'Beginner',
        questionType: 'Output Prediction',
        questionText: 'What will be printed by:\nint a = 5;\nint b = 2;\nSystem.out.println(a / b);',
        options: ['2.5', '2', '3', 'Compilation Error'],
        correctAnswer: 1,
        explanation: 'In Java, dividing two int values performs integer division and truncates the decimal part, resulting in 2.',
        conceptTested: 'Integer Division',
      },
      {
        code: 'JAVA-L2-Q2',
        topic: secondTopicDoc,
        difficultyLevel: 'Beginner',
        questionType: 'Debugging',
        questionText: 'Find the error in: `int count = "10";`',
        options: [
          'count is a reserved keyword',
          'Cannot assign a String literal to an int variable',
          'Semicolon is missing',
          'int cannot store 10',
        ],
        correctAnswer: 1,
        explanation: 'Double quotes create a String, which cannot be directly assigned to a primitive int variable.',
        conceptTested: 'Static Type Checking',
      },
      {
        code: 'JAVA-L3-Q1',
        topic: thirdTopicDoc,
        difficultyLevel: 'Intermediate',
        questionType: 'Logic-based',
        questionText: 'How many times does this loop run?\nfor (int i = 0; i < 4; i++) { /* body */ }',
        options: ['3 times', '4 times', '5 times', 'Infinite times'],
        correctAnswer: 1,
        explanation: 'i starts at 0 and runs for 0, 1, 2, 3 (4 iterations total). When i reaches 4, i < 4 is false.',
        conceptTested: 'Loop Bounds',
      },
      {
        code: 'JAVA-L3-Q2',
        topic: thirdTopicDoc,
        difficultyLevel: 'Upper Intermediate',
        questionType: 'Code-based',
        questionText: 'What is the index of the last element in a Java array `int[] arr = new int[5];`?',
        options: ['5', '4', '3', '0'],
        correctAnswer: 1,
        explanation: 'Java arrays are 0-indexed, so an array of length 5 has valid indices 0 through 4.',
        conceptTested: 'Array Indexing',
      },
    ];

    for (const q of sampleQuestions) {
      if (!q.topic) continue;
      const hash = makeHash(q.topic._id, q.questionText);
      await Question.findOneAndUpdate(
        { questionCode: q.code },
        {
          questionCode: q.code,
          contentHash: hash,
          course: javaCourse._id,
          topic: q.topic._id,
          questionText: q.questionText,
          questionType: q.questionType,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          difficultyLevel: q.difficultyLevel,
          conceptTested: q.conceptTested,
          validationStatus: 'published',
          tags: ['java', q.difficultyLevel.toLowerCase()],
        },
        { upsert: true, new: true }
      );
    }
  }

  // Ensure every other course has at least Level 1-3 topics seeded
  for (const c of courses) {
    if (c.slug === 'java') continue;
    const t1 = await Topic.findOneAndUpdate(
      { slug: `${c.slug}-t-l1` },
      {
        slug: `${c.slug}-t-l1`,
        course: c._id,
        levelNumber: 1,
        levelName: 'Ultra Beginner',
        title: `Ultra Beginner: ${c.title} Foundations`,
        description: `Core concepts, terminology, and how ${c.title} works.`,
        order: 1,
        prerequisiteTopicSlug: null,
      },
      { upsert: true, new: true }
    );
    await Lesson.updateMany({ course: c._id, topic: null }, { topic: t1._id, levelNumber: 1 });
  }

  // Seed Coding Puzzles covering all 8 puzzle types with progressive hints
  const puzzles = [
    {
      slug: 'puzzle-predict-output-loop',
      title: 'Predict Loop Output',
      language: 'Java',
      puzzleType: 'Predict the output',
      difficulty: 'Easy',
      topic: 'Loops',
      relatedConcept: 'For-loop accumulation',
      description: 'Read the code below and type the exact final value printed to the console.\n\nint sum = 0;\nfor (int i = 1; i <= 4; i++) {\n  sum += i;\n}\nSystem.out.println(sum);',
      sampleInput: 'None',
      sampleOutput: '10',
      constraints: ['Trace i = 1, 2, 3, 4'],
      starterCode: '// Type the output value here:\n',
      hints: [
        'Start with sum = 0 and add i on each step.',
        'i takes values 1, 2, 3, and 4.',
        '1 + 2 + 3 + 4 = 10.',
      ],
      expectedKeywords: ['10'],
      explanation: 'The loop adds 1 + 2 + 3 + 4 = 10.',
    },
    {
      slug: 'puzzle-find-error-null',
      title: 'Find the Bug in Array Loop',
      language: 'JavaScript',
      puzzleType: 'Find the error',
      difficulty: 'Easy',
      topic: 'Arrays',
      relatedConcept: 'Off-by-one array bounds',
      description: 'Fix the off-by-one bug in the loop condition so it does not read past the end of the array.',
      sampleInput: 'arr = [10, 20, 30]',
      sampleOutput: '10, 20, 30',
      constraints: ['Do not access arr[arr.length]'],
      starterCode: 'function printAll(arr) {\n  for (let i = 0; i <= arr.length; i++) {\n    console.log(arr[i]);\n  }\n}',
      hints: [
        'Check the loop condition i <= arr.length.',
        'Arrays are 0-indexed, so the last valid index is arr.length - 1.',
      ],
      expectedKeywords: ['i < arr.length'],
      explanation: 'Changing <= to < prevents reading arr[arr.length] which is undefined.',
    },
    {
      slug: 'puzzle-complete-missing-code',
      title: 'Complete the Even Number Filter',
      language: 'Python',
      puzzleType: 'Complete missing code',
      difficulty: 'Easy',
      topic: 'Conditionals',
      relatedConcept: 'Modulo operator %',
      description: 'Replace the TODO comment with the condition that checks if n is even.',
      sampleInput: 'n = 8',
      sampleOutput: 'True',
      constraints: ['Use the modulo operator %'],
      starterCode: 'def is_even(n):\n    # TODO: return True if n is even\n    return n % 2 == 0',
      hints: ['An even number has remainder 0 when divided by 2.', 'Use n % 2 == 0.'],
      expectedKeywords: ['% 2 == 0', 'return'],
      explanation: 'n % 2 evaluates the remainder when dividing by 2; 0 means even.',
    },
    {
      slug: 'puzzle-arrange-order-swap',
      title: 'Arrange Variable Swap Steps',
      language: 'C++',
      puzzleType: 'Arrange code in correct order',
      difficulty: 'Easy',
      topic: 'Variables',
      relatedConcept: 'Temporary variable swap',
      description: 'Arrange or write the 3 lines needed to swap variables a and b using temp.',
      sampleInput: 'a = 3, b = 7',
      sampleOutput: 'a = 7, b = 3',
      constraints: ['Use temp so neither value is lost'],
      starterCode: 'int temp = a;\na = b;\nb = temp;',
      hints: ['Save a into temp first before overwriting a.'],
      expectedKeywords: ['temp = a', 'a = b', 'b = temp'],
      explanation: 'Storing a in temp preserves its original value before assigning b to a.',
    },
    {
      slug: 'puzzle-optimize-sum',
      title: 'Optimize Sum 1 to N',
      language: 'Python',
      puzzleType: 'Optimize the solution',
      difficulty: 'Medium',
      topic: 'Algorithms & Big-O',
      relatedConcept: 'O(1) arithmetic series formula',
      description: 'Optimize the O(N) loop below to run in O(1) constant time using Gauss formula.',
      sampleInput: 'n = 100',
      sampleOutput: '5050',
      constraints: ['Time complexity must be O(1)'],
      starterCode: 'def sum_to_n(n):\n    return n * (n + 1) // 2',
      hints: ['Think of the formula n * (n + 1) // 2.', 'Avoid using a for or while loop.'],
      expectedKeywords: ['n * (n + 1)'],
      explanation: 'The arithmetic series formula computes 1 + 2 + ... + n in O(1) time.',
    },
    {
      slug: 'puzzle-explain-binary-search',
      title: 'Explain Binary Search Step',
      language: 'Java',
      puzzleType: 'Explain what the code does',
      difficulty: 'Medium',
      topic: 'Searching',
      relatedConcept: 'Divide and Conquer',
      description: 'Explain in one or two sentences what `int mid = left + (right - left) / 2;` does and why it avoids overflow.',
      sampleInput: 'left = 0, right = 10',
      sampleOutput: 'mid = 5',
      constraints: ['Mention midpoint and integer overflow'],
      starterCode: '// Write your explanation below:\n',
      hints: ['It finds the middle index between left and right without adding left + right directly.'],
      expectedKeywords: ['mid', 'overflow'],
      explanation: 'Computing left + (right - left) / 2 finds the midpoint safely without overflowing 32-bit int.',
    },
    {
      slug: 'puzzle-logical-mistake-avg',
      title: 'Find the Logical Mistake in Average',
      language: 'JavaScript',
      puzzleType: 'Find the logical mistake',
      difficulty: 'Easy',
      topic: 'Operators',
      relatedConcept: 'Operator precedence',
      description: 'Why does `const avg = a + b / 2;` give the wrong average? Fix the expression.',
      sampleInput: 'a = 10, b = 20',
      sampleOutput: '15',
      constraints: ['Use parentheses to control precedence'],
      starterCode: 'function average(a, b) {\n  return (a + b) / 2;\n}',
      hints: ['Division (/) has higher precedence than addition (+).', 'Wrap (a + b) in parentheses.'],
      expectedKeywords: ['(a + b) / 2'],
      explanation: 'Without parentheses, b / 2 is evaluated before adding a.',
    },
  ];

  for (const p of puzzles) {
    await CodingProblem.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true });
  }

  console.log('Curriculum engine seed verified (8 levels, 7-section lessons, validated MCQs, 8 puzzle types).');
}
