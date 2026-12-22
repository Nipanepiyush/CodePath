import Course from '../models/Course.js';
import Book from '../models/Book.js';
import Reference from '../models/Reference.js';

const BOOKS_SEED = [
  {
    slug: 'head-first-java',
    title: 'Head First Java',
    authors: ['Kathy Sierra', 'Bert Bates', 'Trisha Gee'],
    edition: '3rd Edition',
    publisher: "O'Reilly Media",
    isbn: '978-1492091653',
    description:
      'A brain-friendly, visual guide to Java and Object-Oriented Programming designed for beginners and visual learners.',
    difficulty: 'Beginner',
    topicsCovered: ['Java Basics', 'Classes & Objects', 'Inheritance', 'Polymorphism', 'Collections', 'Exception Handling'],
    chapters: [
      { chapterNumber: 1, title: 'Breaking the Surface (Dive In)' },
      { chapterNumber: 2, title: 'A Trip to Objectville (Classes & Objects)' },
      { chapterNumber: 3, title: 'Know Your Variables (Primitives & References)' },
      { chapterNumber: 4, title: 'How Objects Behave (Methods & Parameters)' },
      { chapterNumber: 7, title: 'Better Living in Objectville (Inheritance & Polymorphism)' },
      { chapterNumber: 11, title: 'Data Structures (Collections & Generics)' },
      { chapterNumber: 13, title: 'Risky Behavior (Exception Handling)' },
    ],
    officialUrl: 'https://www.oreilly.com/library/view/head-first-java/9781492091646/',
    verified: true,
  },
  {
    slug: 'core-java-vol-1',
    title: 'Core Java, Volume I: Fundamentals',
    authors: ['Cay S. Horstmann'],
    edition: '12th Edition',
    publisher: 'Pearson / InformIT',
    isbn: '978-0137673629',
    description:
      'Authoritative, thorough guide to Java fundamentals including data types, OOP, interfaces, exceptions, and collections.',
    difficulty: 'Intermediate',
    topicsCovered: ['Fundamental Programming Structures', 'Objects & Classes', 'Inheritance', 'Interfaces', 'Exceptions', 'Collections'],
    chapters: [
      { chapterNumber: 3, title: 'Fundamental Programming Structures in Java' },
      { chapterNumber: 4, title: 'Objects and Classes' },
      { chapterNumber: 5, title: 'Inheritance' },
      { chapterNumber: 6, title: 'Interfaces, Lambda Expressions, and Inner Classes' },
      { chapterNumber: 7, title: 'Exceptions, Assertions, and Logging' },
      { chapterNumber: 9, title: 'Collections' },
    ],
    officialUrl: 'https://www.informit.com/store/core-java-volume-i-fundamentals-9780137673629',
    verified: true,
  },
  {
    slug: 'core-java-vol-2',
    title: 'Core Java, Volume II: Advanced Features',
    authors: ['Cay S. Horstmann'],
    edition: '12th Edition',
    publisher: 'Pearson / InformIT',
    isbn: '978-0137871070',
    description:
      'Covers advanced Java APIs including Streams, File I/O, Networking, Concurrency, and Database Programming (JDBC).',
    difficulty: 'Advanced',
    topicsCovered: ['Input & Output', 'Streams', 'Concurrency', 'Database Programming (JDBC)', 'Networking'],
    chapters: [
      { chapterNumber: 1, title: 'Streams' },
      { chapterNumber: 2, title: 'Input and Output' },
      { chapterNumber: 5, title: 'Database Programming (JDBC)' },
    ],
    officialUrl: 'https://www.informit.com/store/core-java-volume-ii-advanced-features-9780137871070',
    verified: true,
  },
  {
    slug: 'thinking-in-java',
    title: 'Thinking in Java',
    authors: ['Bruce Eckel'],
    edition: '4th Edition',
    publisher: 'MindView LLC / Prentice Hall',
    isbn: '978-0131872486',
    description:
      'Deep conceptual exploration of why Java and Object-Oriented design work the way they do.',
    difficulty: 'Intermediate',
    topicsCovered: ['Object-Oriented Design', 'Polymorphism', 'Interfaces', 'Error Handling', 'Concurrency'],
    chapters: [
      { chapterNumber: 1, title: 'Introduction to Objects' },
      { chapterNumber: 8, title: 'Polymorphism' },
      { chapterNumber: 9, title: 'Interfaces' },
      { chapterNumber: 12, title: 'Error Handling with Exceptions' },
      { chapterNumber: 21, title: 'Concurrency' },
    ],
    officialUrl: 'https://www.mindviewllc.com/',
    verified: true,
  },
];

export async function seedReferencesAndBooks() {
  const bookMap = new Map();
  for (const b of BOOKS_SEED) {
    const doc = await Book.findOneAndUpdate({ slug: b.slug }, b, { upsert: true, new: true });
    bookMap.set(b.slug, doc);
  }

  const javaCourse = await Course.findOne({ slug: 'java' });
  const dsaCourse = await Course.findOne({ slug: 'dsa' });

  const now = new Date();

  if (javaCourse) {
    const hf = bookMap.get('head-first-java');
    const cj1 = bookMap.get('core-java-vol-1');
    const cj2 = bookMap.get('core-java-vol-2');
    const tij = bookMap.get('thinking-in-java');

    const javaRefs = [
      // Chapter 1: Introduction to Java
      {
        chapterId: 'java-ch-1',
        title: 'Oracle Java Tutorials — Getting Started',
        description: 'Official Oracle guide covering JDK setup, compiling, and running your first Java program.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/getStarted/index.html',
        difficulty: 'Beginner',
        estimatedReadingTime: '15 min',
      },
      {
        chapterId: 'java-ch-1',
        title: 'GeeksforGeeks — Java Tutorial & Introduction',
        description: 'Beginner-friendly third-party overview of Java features, JVM/JRE/JDK, and syntax.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/java/',
        difficulty: 'Beginner',
        estimatedReadingTime: '10 min',
      },
      {
        chapterId: 'java-ch-1',
        title: 'Head First Java — Chapter 1: Breaking the Surface',
        description: 'Visual introduction to how Java compiles to bytecode and runs on the JVM.',
        sourceName: "O'Reilly Media",
        sourceType: 'book',
        url: hf.officialUrl,
        bookId: hf._id,
        relevantChapter: 'Chapter 1: Breaking the Surface',
        difficulty: 'Beginner',
      },
      // Chapter 2: Variables and Data Types
      {
        chapterId: 'java-ch-2',
        title: 'Oracle Java Tutorials — Primitive Data Types',
        description: 'Official reference for Java primitive types, default values, and literals.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html',
        difficulty: 'Beginner',
        estimatedReadingTime: '12 min',
      },
      {
        chapterId: 'java-ch-2',
        title: 'GeeksforGeeks — Variables in Java',
        description: 'Explains local, instance, and static variables with clear examples.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/variables-in-java/',
        difficulty: 'Beginner',
        estimatedReadingTime: '8 min',
      },
      // Chapter 3: Operators
      {
        chapterId: 'java-ch-3',
        title: 'Oracle Java Tutorials — Operators',
        description: 'Official documentation on arithmetic, unary, relational, and conditional operators.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/operators.html',
        difficulty: 'Beginner',
        estimatedReadingTime: '10 min',
      },
      {
        chapterId: 'java-ch-3',
        title: 'GeeksforGeeks — Operators in Java',
        description: 'Step-by-step tutorial on Java operator precedence and examples.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/operators-in-java/',
        difficulty: 'Beginner',
        estimatedReadingTime: '10 min',
      },
      // Chapter 4: Conditional Statements
      {
        chapterId: 'java-ch-4',
        title: 'Oracle Java Tutorials — if-then and if-then-else',
        description: 'Official control-flow documentation for conditional branching in Java.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/if.html',
        difficulty: 'Beginner',
        estimatedReadingTime: '8 min',
      },
      {
        chapterId: 'java-ch-4',
        title: 'GeeksforGeeks — Decision Making in Java',
        description: 'Covers if, if-else, nested if, and switch statements with examples.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/decision-making-javaif-else-switch-break-continue-jump/',
        difficulty: 'Beginner',
        estimatedReadingTime: '10 min',
      },
      // Chapter 5: Loops
      {
        chapterId: 'java-ch-5',
        title: 'Oracle Java Tutorials — The for Statement',
        description: 'Official Oracle guide on for loops and enhanced for-each iteration.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/for.html',
        difficulty: 'Beginner',
        estimatedReadingTime: '10 min',
      },
      {
        chapterId: 'java-ch-5',
        title: 'GeeksforGeeks — Loops in Java',
        description: 'Detailed guide on for, while, and do-while loops.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/loops-in-java/',
        difficulty: 'Beginner',
        estimatedReadingTime: '10 min',
      },
      // Chapter 6: Patterns
      {
        chapterId: 'java-ch-6',
        title: 'GeeksforGeeks — Pyramid & Star Pattern Programs in Java',
        description: 'Nested loop exercises for building pyramid, triangle, and number patterns.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/programs-printing-pyramid-patterns-java/',
        difficulty: 'Beginner',
        estimatedReadingTime: '15 min',
      },
      // Chapter 7: Methods
      {
        chapterId: 'java-ch-7',
        title: 'Oracle Java Tutorials — Defining Methods',
        description: 'Official documentation on method signatures, parameters, and overloading.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html',
        difficulty: 'Beginner',
        estimatedReadingTime: '12 min',
      },
      {
        chapterId: 'java-ch-7',
        title: 'GeeksforGeeks — Methods in Java',
        description: 'Covers method declaration, call stack, and method overloading.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/methods-in-java/',
        difficulty: 'Beginner',
        estimatedReadingTime: '10 min',
      },
      {
        chapterId: 'java-ch-7',
        title: 'Core Java, Volume I — Chapter 4: Objects and Classes',
        description: 'In-depth coverage of methods, implicit/explicit parameters, and static methods.',
        sourceName: 'Pearson / InformIT',
        sourceType: 'book',
        url: cj1.officialUrl,
        bookId: cj1._id,
        relevantChapter: 'Chapter 4: Objects and Classes',
        difficulty: 'Intermediate',
      },
      // Chapter 8: Arrays
      {
        chapterId: 'java-ch-8',
        title: 'Oracle Java Tutorials — Arrays',
        description: 'Official Oracle guide on declaring, initializing, and copying arrays.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/arrays.html',
        difficulty: 'Beginner',
        estimatedReadingTime: '12 min',
      },
      {
        chapterId: 'java-ch-8',
        title: 'GeeksforGeeks — Arrays in Java',
        description: 'Covers 1D, 2D arrays, and java.util.Arrays utility methods.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/arrays-in-java/',
        difficulty: 'Beginner',
        estimatedReadingTime: '12 min',
      },
      // Chapter 9: OOP Concepts
      {
        chapterId: 'java-ch-9',
        title: 'Oracle Java Tutorials — Object-Oriented Programming Concepts',
        description: 'Official introduction to objects, classes, inheritance, interfaces, and polymorphism.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/java/concepts/index.html',
        difficulty: 'Intermediate',
        estimatedReadingTime: '15 min',
      },
      {
        chapterId: 'java-ch-9',
        title: 'GeeksforGeeks — OOPs Concepts in Java',
        description: 'Comprehensive third-party tutorial on encapsulation, inheritance, and polymorphism.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/object-oriented-programming-oops-concept-in-java/',
        difficulty: 'Intermediate',
        estimatedReadingTime: '15 min',
      },
      {
        chapterId: 'java-ch-9',
        title: 'Thinking in Java — Chapter 8: Polymorphism',
        description: 'Deep dive into late binding, method overriding, and extensible OOP design.',
        sourceName: 'MindView LLC',
        sourceType: 'book',
        url: tij.officialUrl,
        bookId: tij._id,
        relevantChapter: 'Chapter 8: Polymorphism',
        difficulty: 'Intermediate',
      },
      // Chapter 10: Exception Handling
      {
        chapterId: 'java-ch-10',
        title: 'Oracle Java Tutorials — Exceptions',
        description: 'Official Oracle trail on try-catch-finally, checked vs unchecked exceptions, and try-with-resources.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html',
        difficulty: 'Intermediate',
        estimatedReadingTime: '15 min',
      },
      {
        chapterId: 'java-ch-10',
        title: 'GeeksforGeeks — Exceptions in Java',
        description: 'Practical examples of exception hierarchy and custom exceptions.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/exceptions-in-java/',
        difficulty: 'Intermediate',
        estimatedReadingTime: '12 min',
      },
      // Chapter 11: Collections
      {
        chapterId: 'java-ch-11',
        title: 'Oracle Java Tutorials — Collections Trail',
        description: 'Official Oracle documentation for List, Set, Queue, Map, and algorithms.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/collections/index.html',
        difficulty: 'Intermediate',
        estimatedReadingTime: '20 min',
      },
      {
        chapterId: 'java-ch-11',
        title: 'GeeksforGeeks — Collections in Java',
        description: 'Overview of ArrayList, HashSet, HashMap, and iterators.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/collections-in-java-2/',
        difficulty: 'Intermediate',
        estimatedReadingTime: '15 min',
      },
      // Chapter 12: File Handling
      {
        chapterId: 'java-ch-12',
        title: 'Oracle Java Tutorials — Basic I/O',
        description: 'Official Oracle guide on byte streams, character streams, and file I/O.',
        sourceName: 'Oracle Java Documentation',
        sourceType: 'official_documentation',
        url: 'https://docs.oracle.com/javase/tutorial/essential/io/index.html',
        difficulty: 'Intermediate',
        estimatedReadingTime: '15 min',
      },
      {
        chapterId: 'java-ch-12',
        title: 'GeeksforGeeks — File Handling in Java',
        description: 'Examples using File, FileReader, FileWriter, and BufferedReader.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/java/file-handling-in-java/',
        difficulty: 'Intermediate',
        estimatedReadingTime: '12 min',
      },
      {
        chapterId: 'java-ch-12',
        title: 'Core Java, Volume II — Chapter 2: Input and Output',
        description: 'Comprehensive coverage of streams, readers/writers, and NIO.2 files.',
        sourceName: 'Pearson / InformIT',
        sourceType: 'book',
        url: cj2.officialUrl,
        bookId: cj2._id,
        relevantChapter: 'Chapter 2: Input and Output',
        difficulty: 'Advanced',
      },
      // Further Practice (CodePath Internal Practice Links)
      {
        chapterId: 'java-ch-1',
        title: 'CodePath MCQ Question Bank — Ultra Beginner Java',
        description: 'Practice validated conceptual and syntax MCQs for Java foundations.',
        sourceName: 'CodePath Practice',
        sourceType: 'practice',
        url: '/mcq-practice',
        difficulty: 'Beginner',
        estimatedReadingTime: '10 min',
      },
      {
        chapterId: 'java-ch-5',
        title: 'CodePath Coding Puzzle Arena — Loop Challenges',
        description: 'Solve output prediction and loop debugging puzzles.',
        sourceName: 'CodePath Practice',
        sourceType: 'practice',
        url: '/coding',
        difficulty: 'Beginner',
        estimatedReadingTime: '15 min',
      },
    ];

    for (const ref of javaRefs) {
      await Reference.findOneAndUpdate(
        { courseId: javaCourse._id, chapterId: ref.chapterId, url: ref.url },
        {
          ...ref,
          courseId: javaCourse._id,
          verified: true,
          status: 'active',
          lastVerifiedAt: now,
        },
        { upsert: true, new: true }
      );
    }
  }

  if (dsaCourse) {
    await Reference.findOneAndUpdate(
      {
        courseId: dsaCourse._id,
        chapterId: 'dsa-ch-1',
        url: 'https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/',
      },
      {
        courseId: dsaCourse._id,
        chapterId: 'dsa-ch-1',
        title: 'GeeksforGeeks — Data Structures and Algorithms Roadmap',
        description: 'Topic-wise DSA articles covering arrays, linked lists, trees, graphs, and DP.',
        sourceName: 'GeeksforGeeks',
        sourceType: 'article',
        url: 'https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/',
        difficulty: 'Intermediate',
        estimatedReadingTime: '20 min',
        verified: true,
        status: 'active',
        lastVerifiedAt: now,
      },
      { upsert: true, new: true }
    );
  }

  console.log('Verified chapter references and recommended book library seeded.');
}
