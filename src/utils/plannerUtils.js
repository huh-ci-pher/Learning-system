/**
 * plannerUtils.js — Topic-Aware Curriculum Generator v2
 * ─────────────────────────────────────────────────────────────
 * Improvements over v1:
 *   - Multi-goal modifiers applied from ALL selected goals (not first-wins)
 *   - Level shaping changes task count + depth (not blind content skipping)
 *   - Week objects carry taskCategory for task manager integration
 *   - buildWeek() delegates to applyLevelShaping() for structured tasks
 *   - generateMockPlan alias preserved for Planner.jsx backward compat
 */

import { genId } from './idUtils.js'
import { today } from './dateUtils.js'
import { mergeGoalModifiers, applyLevelShaping, LEVEL_CONFIG } from './goalModifiers.js'


const CURRICULA = {

  java: [
    {
      unit: 'Environment Setup & JVM Fundamentals',
      subtopics: ['JDK installation and IDE configuration', 'Compilation pipeline and JVM internals', 'Variables, primitives, and memory layout'],
      conceptTask: 'Read the JVM Architecture overview on Oracle docs — understand class loading, heap, and stack',
      practiceTask: 'Write 10 small programmes exercising each primitive type and arithmetic operator',
      implTask: 'Build a command-line calculator using Scanner — support +, -, *, /, % with input validation',
    },
    {
      unit: 'OOP — Classes, Objects & Encapsulation',
      subtopics: ['Class design, constructors, and this keyword', 'Access modifiers and encapsulation', 'Instance vs static members'],
      conceptTask: 'Study class diagrams and understand the encapsulation principle with real-world analogies',
      practiceTask: 'Solve 5 OOP class-design exercises on HackerRank Java track',
      implTask: 'Model a Library system: Book, Member, and Librarian classes with getters, setters, and toString()',
    },
    {
      unit: 'OOP — Inheritance & Polymorphism',
      subtopics: ['extends, super(), and constructor chaining', 'Abstract classes vs interfaces', 'Runtime polymorphism and overriding'],
      conceptTask: 'Study the Liskov Substitution Principle — find one Java standard library violation and one example of correct usage',
      practiceTask: 'Implement an Animal hierarchy with 4 concrete subclasses and a polymorphic makeSound() method',
      implTask: 'Refactor the Library system to use an abstract Entity base class and an IStorable interface',
    },
    {
      unit: 'Exception Handling & File I/O',
      subtopics: ['try-catch-finally and multi-catch', 'Checked vs unchecked exceptions, custom exceptions', 'File I/O with BufferedReader and BufferedWriter'],
      conceptTask: 'Read the Java Exception Hierarchy documentation — map 10 common exceptions to their superclasses',
      practiceTask: 'Write a programme that handles 5 different exception types gracefully with informative messages',
      implTask: 'Add file-based persistence to the Library system — save and load book data with proper error handling',
    },
    {
      unit: 'Collections Framework',
      subtopics: ['List, Set, Map interfaces and contracts', 'ArrayList, LinkedList, HashMap, TreeMap, HashSet', 'Iterator pattern and for-each loop'],
      conceptTask: 'Study the Collections Framework class hierarchy diagram — understand when to choose each implementation',
      practiceTask: 'Solve 8 collection-manipulation problems on LeetCode (easy difficulty)',
      implTask: 'Redesign the Library system storage to use a HashMap for O(1) lookup by ISBN',
    },
    {
      unit: 'Generics & Type Safety',
      subtopics: ['Generic classes and methods', 'Bounded type parameters with extends', 'Wildcards: ? extends and ? super'],
      conceptTask: 'Read Effective Java — Chapter on Generics (Items 26-32 summary) focusing on type erasure',
      practiceTask: 'Write 3 generic utility classes: Pair<A,B>, Stack<T>, and Result<T> with full error wrapping',
      implTask: 'Make the Library system repository layer generic — a Repository<T, ID> interface with concrete implementation',
    },
    {
      unit: 'Functional Interfaces & Lambda Expressions',
      subtopics: ['Function, Predicate, Consumer, Supplier interfaces', 'Lambda syntax and method references (::)', 'Comparator with lambdas and chaining'],
      conceptTask: 'Study @FunctionalInterface and SAM types — understand how lambdas desugar to anonymous classes',
      practiceTask: 'Replace all anonymous inner classes in your previous code with equivalent lambda expressions',
      implTask: 'Add lambda-based search and filter to the Library system — search by author, title, and publish year',
    },
    {
      unit: 'Stream API & Data Pipelines',
      subtopics: ['stream(), filter(), map(), flatMap(), reduce()', 'Collectors: toList, groupingBy, joining, counting', 'Lazy evaluation and terminal vs intermediate operations'],
      conceptTask: 'Read the Stream API Javadoc for 8 key methods — draw a pipeline diagram for a complex chain',
      practiceTask: 'Solve 10 stream-based data processing problems — transform, aggregate, and group collections',
      implTask: 'Rewrite all Library system search and reporting logic using only Stream operations and Collectors',
    },
    {
      unit: 'Multithreading Fundamentals',
      subtopics: ['Thread lifecycle, Runnable, and Callable', 'synchronized keyword and volatile memory model', 'wait/notify and the producer-consumer pattern'],
      conceptTask: 'Study the Java Memory Model and the happens-before guarantee — draw a timeline diagram',
      practiceTask: 'Implement a producer-consumer system using a BlockingQueue with 2 producers and 3 consumers',
      implTask: 'Add a concurrent book-checkout simulation to the Library system — prevent race conditions with synchronisation',
    },
    {
      unit: 'Concurrency Utilities & CompletableFuture',
      subtopics: ['ExecutorService, ThreadPoolExecutor, and Executors factory', 'CompletableFuture chaining and exception handling', 'CountDownLatch, Semaphore, and CyclicBarrier'],
      conceptTask: 'Read Java Concurrency in Practice — Chapter 6 summary on thread pools',
      practiceTask: 'Build a parallel file-processing utility: process 100 files concurrently using a fixed thread pool',
      implTask: 'Migrate Library system async report generation to CompletableFuture with proper error recovery',
    },
    {
      unit: 'Modern Java — Records, Sealed Classes & Pattern Matching',
      subtopics: ['Records and compact constructors', 'Sealed classes and permitted subtypes', 'Pattern matching for instanceof and switch expressions'],
      conceptTask: 'Skim JEPs 395 (Records), 409 (Sealed), and 441 (Pattern Matching) on OpenJDK — note key constraints',
      practiceTask: 'Refactor 3 existing POJOs to Records and model an algebraic data type using sealed interfaces',
      implTask: 'Modernise the Library system codebase to Java 17 idioms — Records for DTOs, sealed classes for status types',
    },
    {
      unit: 'Capstone — Full Java Backend CLI Application',
      subtopics: ['End-to-end architecture design and package structure', 'Unit testing with JUnit 5 and assertion libraries', 'Packaging as an executable JAR with Maven/Gradle'],
      conceptTask: 'Design the full class diagram and package breakdown on paper before writing a single line',
      practiceTask: 'Write 25+ unit tests covering all business logic — aim for 80%+ coverage',
      implTask: 'Package and ship a fully working CLI inventory or task manager app — clean README, GitHub release, passing tests',
    },
  ],

  spring: [
    {
      unit: 'Spring IoC Container & Dependency Injection',
      subtopics: ['ApplicationContext and BeanFactory', 'Bean lifecycle: init, use, destroy', 'Constructor injection vs field injection — trade-offs'],
      conceptTask: 'Read Spring Framework reference: Core Container section — understand BeanDefinition internals',
      practiceTask: 'Configure 5 beans in Java @Configuration and compare with XML config — note verbosity differences',
      implTask: 'Build a small console app demonstrating constructor injection with a Service → Repository chain',
    },
    {
      unit: 'Spring Boot Auto-Configuration & Profiles',
      subtopics: ['@SpringBootApplication, @EnableAutoConfiguration', 'application.properties vs application.yml', 'Spring Profiles: dev/test/prod config separation'],
      conceptTask: 'Read Spring Boot auto-configuration documentation — trace how a starter activates beans',
      practiceTask: 'Create a project with 3 profiles and verify different datasource configs load per profile',
      implTask: 'Set up a multi-environment Spring Boot app with secrets externalised to environment variables',
    },
    {
      unit: 'Building REST Controllers',
      subtopics: ['@RestController, @RequestMapping, and HTTP method mappings', '@PathVariable, @RequestParam, @RequestBody', 'ResponseEntity and HttpStatus codes'],
      conceptTask: 'Study the REST architectural constraints — statelessness, uniform interface, cacheability',
      practiceTask: 'Implement full GET/POST/PUT/PATCH/DELETE for a /products resource with Postman tests',
      implTask: 'Build a complete /api/products CRUD REST API returning correct HTTP status codes for every scenario',
    },
    {
      unit: 'Service Layer, DTOs & Mapping',
      subtopics: ['@Service and @Component stereotypes', 'DTO pattern and domain model separation', 'MapStruct or manual mapping strategy'],
      conceptTask: 'Read about Separation of Concerns and layered architecture — draw the Controller/Service/Repo triangle',
      practiceTask: 'Extract all business logic from controllers into a ProductService with an interface contract',
      implTask: 'Add ProductRequestDTO and ProductResponseDTO — map cleanly between domain and API layer',
    },
    {
      unit: 'Spring Data JPA & Database Access',
      subtopics: ['@Entity, @Id, @Column, and relationship annotations', 'JpaRepository, CrudRepository, and derived query methods', 'JPQL and native @Query'],
      conceptTask: 'Read Spring Data JPA reference: Chapter 3 — Derived Queries and Query Methods',
      practiceTask: 'Write 10 derived query methods and verify with test data in an H2 in-memory database',
      implTask: 'Connect the REST API to PostgreSQL via Spring Data JPA — migrations with Flyway or Liquibase',
    },
    {
      unit: 'Request Validation & Global Error Handling',
      subtopics: ['@Valid, @NotNull, @Size, @Email, @Pattern on DTOs', 'MethodArgumentNotValidException and BindingResult', '@ControllerAdvice and @ExceptionHandler'],
      conceptTask: 'Study Bean Validation 2.0 (JSR 380) annotations — note what each constraint checks',
      practiceTask: 'Add validation to all request DTOs and test every validation error path via Postman',
      implTask: 'Build a @ControllerAdvice that returns RFC 7807 Problem Details JSON for all error types',
    },
    {
      unit: 'Spring Security — Authentication & Authorisation',
      subtopics: ['SecurityFilterChain and filter ordering', 'UserDetailsService, PasswordEncoder (BCrypt)', 'Method security: @PreAuthorize, @Secured'],
      conceptTask: 'Read Spring Security architecture overview — trace a request through the filter chain',
      practiceTask: 'Secure an API with Basic Auth — test with curl and verify unauthenticated requests get 401',
      implTask: 'Add username/password login with BCrypt-hashed credentials and role-based access to /api/admin endpoints',
    },
    {
      unit: 'JWT Authentication & Stateless Sessions',
      subtopics: ['JWT structure: header.payload.signature', 'Token generation with JJWT library', 'OncePerRequestFilter for token validation'],
      conceptTask: 'Study RFC 7519 JWT specification — decode 5 sample tokens on jwt.io and identify claims',
      practiceTask: 'Implement a /auth/login endpoint that returns a signed JWT on success',
      implTask: 'Replace session auth with full JWT flow — issue on login, validate on every protected request, handle expiry',
    },
    {
      unit: 'Testing Spring Boot Applications',
      subtopics: ['@SpringBootTest, @WebMvcTest, @DataJpaTest slice tests', 'MockMvc for controller layer testing', 'Mockito for service-layer isolation'],
      conceptTask: 'Read Martin Fowler\'s Test Pyramid article — understand why unit tests should dominate',
      practiceTask: 'Write 12 unit tests and 6 integration tests — test all controller endpoints and service methods',
      implTask: 'Achieve 80%+ code coverage with a full test suite — run with JaCoCo and fix uncovered branches',
    },
    {
      unit: 'API Documentation, Versioning & OpenAPI',
      subtopics: ['Springdoc OpenAPI / Swagger UI setup', 'URI versioning vs header versioning strategies', 'OpenAPI annotations for rich documentation'],
      conceptTask: 'Study API versioning patterns — compare URI, header, and query-param approaches',
      practiceTask: 'Document all endpoints with @Operation, @ApiResponse, and @Schema annotations',
      implTask: 'Generate an interactive Swagger UI, publish v1 and v2 side-by-side with a changelog',
    },
    {
      unit: 'Deployment, Actuator & Production Config',
      subtopics: ['Dockerising a Spring Boot app with multi-stage build', 'Spring Actuator health, metrics, and info endpoints', 'Environment variables, secrets, and 12-factor config'],
      conceptTask: 'Read the 12-factor app methodology — map each factor to a Spring Boot mechanism',
      practiceTask: 'Build a Docker image locally — verify the app starts, health check passes, and metrics are accessible',
      implTask: 'Deploy to Render or Railway with proper environment variable config and Actuator health endpoint exposed',
    },
    {
      unit: 'Capstone — Production-Ready REST API',
      subtopics: ['Pagination, sorting, and filtering with Pageable', 'Complete test suite and code coverage gate', 'README, API docs, and GitHub Actions CI'],
      conceptTask: 'Design your API contract (OpenAPI YAML) before writing a single line of implementation',
      practiceTask: 'Conduct a self code review against a checklist — fix at least 5 code quality issues',
      implTask: 'Ship a fully documented, tested, and deployed Spring Boot API to GitHub with CI green on every commit',
    },
  ],

  dsa: [
    {
      unit: 'Complexity Analysis & Problem-Solving Framework',
      subtopics: ['Big O notation — time and space complexity', 'Best, average, and worst case analysis', 'Amortized complexity and the problem-solving template'],
      conceptTask: 'Study the Big O cheat sheet — memorise complexity for all standard operations',
      practiceTask: 'Classify 10 algorithm snippets by time complexity without running them',
      implTask: 'Optimise a brute-force two-sum solution from O(n²) to O(n) — document your reasoning',
    },
    {
      unit: 'Arrays — Two Pointers & Sliding Window',
      subtopics: ['Two-pointer technique: opposite ends and same direction', 'Sliding window: fixed and variable size', 'Prefix sums and difference arrays'],
      conceptTask: 'Study the two-pointer and sliding window patterns with annotated diagrams',
      practiceTask: 'Solve: Two Sum, Three Sum, Container with Most Water, Maximum Subarray (Kadane)',
      implTask: 'Solve Longest Substring Without Repeating Characters and Minimum Window Substring with sliding window',
    },
    {
      unit: 'Hashing — Maps, Sets & Frequency Counting',
      subtopics: ['HashMap internals: hashing, chaining, load factor', 'Frequency counting and deduplication patterns', 'Anagram and grouping problems'],
      conceptTask: 'Study open addressing vs chaining collision resolution with worked examples',
      practiceTask: 'Solve: Group Anagrams, Top K Frequent Elements, Word Pattern, Isomorphic Strings',
      implTask: 'Build an LRU Cache from scratch using a HashMap + doubly linked list — O(1) get and put',
    },
    {
      unit: 'Strings & Pattern Matching',
      subtopics: ['String manipulation and built-in methods', 'KMP failure function and linear search', 'Palindrome, anagram, and substring techniques'],
      conceptTask: 'Derive the KMP failure function step by step — trace through "ababcababc"',
      practiceTask: 'Solve: Valid Palindrome, Reverse Words in a String, Longest Palindromic Substring',
      implTask: 'Implement KMP string search from scratch — test against 5 edge cases including empty string and no match',
    },
    {
      unit: 'Linked Lists — Traversal & Pointer Manipulation',
      subtopics: ['Singly and doubly linked list operations', 'Fast/slow pointer — Floyd\'s cycle detection', 'Merge, reverse, and reorder operations'],
      conceptTask: 'Draw memory diagrams for node insertion and deletion at head, tail, and middle',
      practiceTask: 'Solve: Reverse Linked List, Find Middle, Detect Cycle, Merge Two Sorted Lists',
      implTask: 'Implement a fully featured doubly linked list with insert, delete, reverse, and find in O(n)',
    },
    {
      unit: 'Stacks & Queues — Monotonic Patterns',
      subtopics: ['Stack LIFO pattern and monotonic stack technique', 'Queue BFS pattern and circular queue', 'Deque and priority queue use cases'],
      conceptTask: 'Study the monotonic stack pattern — trace Daily Temperatures with a diagram',
      practiceTask: 'Solve: Valid Parentheses, Daily Temperatures, Largest Rectangle in Histogram',
      implTask: 'Build an expression evaluator supporting +, -, *, / and parentheses using two stacks',
    },
    {
      unit: 'Binary Trees — DFS & Recursive Thinking',
      subtopics: ['Inorder, preorder, postorder traversals — recursive and iterative', 'Tree height, diameter, and balanced check', 'BST insert, delete, and search'],
      conceptTask: 'Draw the recursive call tree for inorder traversal of a 7-node tree',
      practiceTask: 'Solve: Invert Binary Tree, Maximum Depth, Lowest Common Ancestor, Path Sum',
      implTask: 'Build a fully functional BST class — insert, delete (all 3 cases), search, and traversals',
    },
    {
      unit: 'Heaps & Top-K Patterns',
      subtopics: ['Min-heap and max-heap properties', 'Heapify, insert, and extract-min with index math', 'Top-K and K-closest problems'],
      conceptTask: 'Study heap insert and extract-min with index calculations — trace on paper for n=7',
      practiceTask: 'Solve: Kth Largest Element in an Array, Find Median from Data Stream, K Closest Points',
      implTask: 'Implement a MinHeap class from scratch using an array — insert, extractMin, and heapify',
    },
    {
      unit: 'Graphs — BFS, DFS & Topological Sort',
      subtopics: ['Adjacency list vs adjacency matrix representation', 'BFS for shortest path (unweighted)', 'DFS for connected components and topological sort'],
      conceptTask: 'Step through BFS and DFS on a 6-node graph — record visited order and parent pointers',
      practiceTask: 'Solve: Number of Islands, Clone Graph, Course Schedule I & II (topological sort)',
      implTask: 'Implement BFS and DFS on an adjacency list from scratch — verify with cycle detection and component count',
    },
    {
      unit: 'Dynamic Programming I — 1D Problems',
      subtopics: ['Memoization (top-down) vs tabulation (bottom-up)', 'Recurrence relation identification strategy', '1D DP: Fibonacci, Climbing Stairs, House Robber, Coin Change'],
      conceptTask: 'Study top-down vs bottom-up DP on Fibonacci — compare call stacks and table filling',
      practiceTask: 'Solve: Coin Change, House Robber, Longest Increasing Subsequence, Jump Game',
      implTask: 'Solve 3 DP problems twice each — once with memoization, once with tabulation — document the transformation',
    },
    {
      unit: 'Dynamic Programming II — 2D & String Problems',
      subtopics: ['2D DP: grid traversal and subsequence problems', 'Longest Common Subsequence and Edit Distance', 'DP on intervals: Matrix Chain, Burst Balloons'],
      conceptTask: 'Fill the full DP table for Edit Distance("horse","ros") by hand — annotate each cell decision',
      practiceTask: 'Solve: Unique Paths, Minimum Path Sum, Longest Common Subsequence, Word Break',
      implTask: 'Solve Edit Distance with full DP table, then optimise to O(n) space — explain the space optimisation',
    },
    {
      unit: 'Mock Interview Preparation & Weak Area Review',
      subtopics: ['Timed 45-minute mock interview format', 'Communication framework: clarify → approach → code → test', 'System design introduction: URL shortener design'],
      conceptTask: 'Identify your 3 weakest topic areas — write a targeted 2-week revision plan',
      practiceTask: 'Complete 2 full timed mock interviews on Pramp or LeetCode mock — record yourself',
      implTask: 'Solve 5 unseen LeetCode mediums in timed conditions — document approach, time complexity, and learnings for each',
    },
  ],

  react: [
    {
      unit: 'React Fundamentals & JSX',
      subtopics: ['JSX syntax and transpilation to React.createElement', 'Functional components and component composition', 'Props — one-way data flow and prop types'],
      conceptTask: 'Read React docs: Describing the UI — all 7 pages with examples',
      practiceTask: 'Build 6 isolated UI components: Button, Card, Avatar, Badge, Alert, and Spinner',
      implTask: 'Create a Profile Card with nested components — photo, bio, tags, and action buttons — accepting all data via props',
    },
    {
      unit: 'State Management with useState',
      subtopics: ['useState hook — state batching and stale closure', 'Controlled vs uncontrolled inputs', 'State lifting and sibling communication'],
      conceptTask: 'Study the controlled component pattern and why uncontrolled inputs cause subtle bugs',
      practiceTask: 'Build counter, accordion, colour picker, and tag-input components with useState',
      implTask: 'Build a fully controlled multi-field registration form with live validation and submit handling',
    },
    {
      unit: 'Side Effects with useEffect',
      subtopics: ['useEffect dependency array — when it runs', 'Cleanup functions and memory leak prevention', 'async/await inside useEffect — race condition handling'],
      conceptTask: 'Map React lifecycle methods (componentDidMount, etc.) to equivalent useEffect patterns',
      practiceTask: 'Fetch JSONPlaceholder /posts, display with loading skeleton and error fallback using useEffect',
      implTask: 'Build a GitHub user search with debounced input — cancel inflight requests on each new keystroke',
    },
    {
      unit: 'Component Composition Patterns',
      subtopics: ['children prop and slot pattern', 'Compound components with Context', 'Custom hooks for extracting stateful logic'],
      conceptTask: 'Read React docs: Sharing State Between Components and Passing Data with Context',
      practiceTask: 'Refactor a 200-line monolithic component into 5 composable focused components',
      implTask: 'Build an Accordion component using the compound component pattern (Accordion, Item, Header, Panel)',
    },
    {
      unit: 'Context API & Global State',
      subtopics: ['createContext, Provider, and useContext', 'When to use Context vs prop drilling vs external state', 'Avoiding context-induced re-renders'],
      conceptTask: 'Study Context vs prop drilling — establish a personal decision rule for when to use each',
      practiceTask: 'Add a ThemeContext with dark/light/system toggle to an existing multi-page app',
      implTask: 'Implement an AuthContext providing user, login(), logout(), and isAuthenticated across the full app',
    },
    {
      unit: 'useReducer & Complex State Logic',
      subtopics: ['useReducer — dispatch, action types, and reducer purity', 'Immer for immutable state updates', 'When useReducer outperforms multiple useState calls'],
      conceptTask: 'Study Redux-style patterns — understand action creators and pure reducer functions',
      practiceTask: 'Migrate a 4-state-variable form component to a single useReducer — compare readability',
      implTask: 'Build a shopping cart with useReducer: add item, remove, update quantity, apply coupon, clear cart',
    },
    {
      unit: 'React Router & Client-Side Navigation',
      subtopics: ['BrowserRouter, Routes, Route, and nested routes', 'useNavigate, useParams, useLocation, useSearchParams', 'Protected routes and redirect patterns'],
      conceptTask: 'Read React Router v6 docs: core concepts — understand the nested render model',
      practiceTask: 'Add 6 routes with layouts and a 404 fallback to an existing project',
      implTask: 'Build a multi-page blog with dynamic post routes, pagination via URL params, and a protected admin route',
    },
    {
      unit: 'Performance — Memoisation & Code Splitting',
      subtopics: ['React.memo and preventing unnecessary re-renders', 'useMemo and useCallback — correct use cases', 'React.lazy and Suspense for code splitting'],
      conceptTask: 'Use React DevTools Profiler to identify and explain 3 avoidable re-renders in an existing app',
      practiceTask: 'Add React.memo, useMemo, and useCallback to a list-heavy component — measure render delta',
      implTask: 'Implement lazy-loaded route components with Suspense, a loading skeleton, and an error boundary',
    },
    {
      unit: 'Forms & Validation with React Hook Form',
      subtopics: ['register, handleSubmit, formState, and watch', 'Zod schema validation and resolver integration', 'Dynamic fields with useFieldArray'],
      conceptTask: 'Compare React Hook Form vs Formik — read the performance benchmark docs',
      practiceTask: 'Rebuild the registration form using React Hook Form + Zod — handle all validation cases',
      implTask: 'Build a multi-step checkout form with validation enforced on each step before advancing',
    },
    {
      unit: 'Data Fetching with TanStack Query',
      subtopics: ['useQuery, isLoading, isError, and data states', 'useMutation and cache invalidation', 'Optimistic updates and stale-while-revalidate'],
      conceptTask: 'Read TanStack Query: Getting Started and Caching documentation',
      practiceTask: 'Replace 3 useEffect-based fetches with useQuery and compare boilerplate reduction',
      implTask: 'Build a full CRUD interface with useMutation — optimistic update on delete, rollback on error',
    },
    {
      unit: 'Testing React with Vitest & Testing Library',
      subtopics: ['render, screen queries, and userEvent simulation', 'Testing async behaviour with waitFor', 'vi.mock for module and API mocking'],
      conceptTask: 'Read Testing Library guiding principles — understand query priority order',
      practiceTask: 'Write 12 tests: rendering, interaction, async data, error states, and accessibility roles',
      implTask: 'Achieve 75%+ coverage on the shopping cart — test every reducer action path',
    },
    {
      unit: 'Capstone — Full React Application',
      subtopics: ['Feature-based folder structure and co-location', 'State management strategy — local vs global decision', 'Deploy to Vercel or Netlify with CI'],
      conceptTask: 'Design a component tree and data flow diagram before writing any code',
      practiceTask: 'Self-review against the Airbnb React style guide — fix all deviations',
      implTask: 'Ship a complete React app (task manager, e-commerce, or dashboard) to production with a passing test suite',
    },
  ],

  'system design': [
    {
      unit: 'System Design Fundamentals & Estimation',
      subtopics: ['Scalability: vertical vs horizontal scaling', 'Latency vs throughput trade-offs', 'Back-of-the-envelope estimation technique'],
      conceptTask: 'Read Designing Data-Intensive Applications Chapter 1 — note 5 key principles',
      practiceTask: 'Estimate storage and QPS for a Twitter-scale system — document every assumption',
      implTask: 'Write a complete back-of-the-envelope calculation document for a 1M DAU social app',
    },
    {
      unit: 'Load Balancing & Reverse Proxies',
      subtopics: ['Round-robin, weighted, and least-connection algorithms', 'L4 (transport) vs L7 (application) load balancers', 'Health checks and connection draining'],
      conceptTask: 'Study NGINX load balancing documentation — understand upstream configuration',
      practiceTask: 'Configure a local NGINX reverse proxy balancing between two local HTTP servers',
      implTask: 'Design the complete load balancing tier for a URL shortener — justify algorithm choice',
    },
    {
      unit: 'Database Selection & Indexing Strategy',
      subtopics: ['SQL vs NoSQL — when each is the right choice', 'B-tree vs LSM-tree index structures', 'Read vs write optimisation and index design'],
      conceptTask: 'Read DDIA Chapter 3: Storage and Retrieval — trace a B-tree lookup',
      practiceTask: 'Run EXPLAIN ANALYZE on a slow query — add an index, re-run, and document the improvement',
      implTask: 'Justify database selection (with index strategy) for 3 distinct system scenarios in writing',
    },
    {
      unit: 'Caching Strategies & Redis',
      subtopics: ['Cache-aside, write-through, write-behind, and read-through', 'Redis data structures: String, Hash, List, ZSet', 'Cache invalidation and TTL management'],
      conceptTask: 'Study Redis use cases documentation — map each data structure to a real-world use case',
      practiceTask: 'Implement cache-aside with Redis for a REST API endpoint — measure latency before and after',
      implTask: 'Design a complete caching layer for a social media feed — handle invalidation on post update',
    },
    {
      unit: 'Asynchronous Messaging & Kafka',
      subtopics: ['Message queues vs pub/sub patterns', 'Kafka topics, partitions, and consumer groups', 'At-least-once vs exactly-once delivery semantics'],
      conceptTask: 'Read Kafka: The Definitive Guide Chapter 1 — understand the log-based storage model',
      practiceTask: 'Produce and consume messages with a local Kafka instance — experiment with partition count',
      implTask: 'Design an order-processing pipeline: order created → inventory check → payment → notification, all via Kafka',
    },
    {
      unit: 'Data Replication & Sharding',
      subtopics: ['Leader-follower replication and replication lag', 'Read-your-writes and monotonic reads consistency', 'Sharding strategies: hash partitioning vs range partitioning'],
      conceptTask: 'Read DDIA Chapter 5: Replication — understand the challenges of eventual consistency',
      practiceTask: 'Calculate the replication lag impact on a banking application — design a mitigation strategy',
      implTask: 'Design the data replication and sharding strategy for a global e-commerce platform',
    },
    {
      unit: 'API Design at Scale & Rate Limiting',
      subtopics: ['REST vs GraphQL vs gRPC — trade-off matrix', 'API gateway pattern and cross-cutting concerns', 'Token bucket and leaky bucket rate limiting algorithms'],
      conceptTask: 'Study Google API Design Guide — note the 5 most important principles',
      practiceTask: 'Implement a token-bucket rate limiter in Java — test with concurrent requests',
      implTask: 'Design a complete API gateway for a microservices backend — auth, rate limiting, routing, observability',
    },
    {
      unit: 'Microservices Architecture & Service Mesh',
      subtopics: ['Service decomposition by domain boundary', 'Synchronous vs asynchronous inter-service communication', 'Service discovery and circuit breaker pattern'],
      conceptTask: 'Read Martin Fowler\'s Microservices article — note trade-offs vs monolith',
      practiceTask: 'Identify service boundaries for an e-commerce monolith — draw a service dependency graph',
      implTask: 'Produce a 6-service microservices architecture with sequence diagrams for 3 key flows',
    },
    {
      unit: 'Designing a URL Shortener',
      subtopics: ['Requirements gathering and capacity planning', 'Base62 encoding and collision avoidance', 'Read-heavy caching and database tier design'],
      conceptTask: 'Study the structured requirements clarification technique — functional, non-functional, constraints',
      practiceTask: 'Estimate storage, QPS, and bandwidth for 100M shortened URLs per month',
      implTask: 'Produce a complete system design document with diagrams, trade-off discussion, and failure mode analysis',
    },
    {
      unit: 'Designing a Social Media Feed',
      subtopics: ['Fan-out on write vs fan-out on read strategies', 'Timeline generation for high-follower accounts', 'Hotspot problem and celebrity account handling'],
      conceptTask: 'Read the Instagram engineering blog on feed architecture',
      practiceTask: 'Calculate storage for 1M users each following 500 accounts — evaluate fan-out approaches',
      implTask: 'Design a Twitter-style feed with a hybrid fan-out approach and a documented latency budget',
    },
    {
      unit: 'Reliability, Observability & SLOs',
      subtopics: ['SLI, SLO, and SLA definitions and calculation', 'Circuit breaker, retry, and timeout patterns', 'Distributed tracing with Zipkin / Jaeger'],
      conceptTask: 'Read Google SRE Book Chapter 4 on SLOs — calculate an error budget for 99.9% SLO',
      practiceTask: 'Add structured logging and Prometheus metrics to an existing API endpoint',
      implTask: 'Design an observability stack for a production service — define SLOs, alert thresholds, and dashboards',
    },
    {
      unit: 'Mock Design Interview — Full Session',
      subtopics: ['45-minute structured interview format', 'Whiteboard communication and trade-off articulation', 'Post-interview self-scoring rubric'],
      conceptTask: 'Review 5 system design solutions on GitHub — score each against a rubric you write',
      practiceTask: 'Record yourself solving a design problem — critique your communication and structure',
      implTask: 'Complete a full mock system design interview with a peer or on interviewing.io — apply feedback immediately',
    },
  ],

  sql: [
    {
      unit: 'Relational Model & Basic SELECT Queries',
      subtopics: ['Tables, rows, columns, and relational theory', 'SELECT, FROM, WHERE, ORDER BY, LIMIT', 'DISTINCT, column aliases, and expression columns'],
      conceptTask: 'Read Mode Analytics SQL Tutorial: Basic section — understand the relational model',
      practiceTask: 'Write 10 SELECT queries on the Northwind database answering specific business questions',
      implTask: 'Answer 5 real business questions on a sample dataset using only basic SQL',
    },
    {
      unit: 'Filtering, String Functions & Date Operations',
      subtopics: ['LIKE, IN, BETWEEN, IS NULL, IS NOT NULL', 'String functions: UPPER, LOWER, TRIM, CONCAT, SUBSTRING', 'Date functions: EXTRACT, DATE_TRUNC, AGE, CAST'],
      conceptTask: 'Study the PostgreSQL string and date function reference — note 3 functions you did not know',
      practiceTask: 'Solve 8 filtering problems on the HackerRank SQL track — medium difficulty',
      implTask: 'Write a data cleaning query: standardise phone numbers, trim whitespace, and normalise dates in a dirty dataset',
    },
    {
      unit: 'Aggregation, GROUP BY & HAVING',
      subtopics: ['COUNT, SUM, AVG, MIN, MAX aggregate functions', 'GROUP BY and HAVING clause semantics', 'Logical query execution order: WHERE before HAVING'],
      conceptTask: 'Study the logical order of SQL query execution — draw a diagram with all 6 clauses',
      practiceTask: 'Write 10 aggregate queries: revenue by category, top 5 customers, daily order count',
      implTask: 'Build a monthly sales summary report with revenue, order count, AOV, and MoM comparison in SQL',
    },
    {
      unit: 'JOINs — All Types & Multi-Table Queries',
      subtopics: ['INNER, LEFT, RIGHT, and FULL OUTER JOIN', 'Self-join and cross join use cases', 'JOIN on multiple conditions and non-equi joins'],
      conceptTask: 'Draw Venn diagrams for each JOIN type — annotate with the rows each includes and excludes',
      practiceTask: 'Solve 10 JOIN problems requiring 3–4 tables each',
      implTask: 'Write a report joining Orders, Customers, Products, and Employees — show order detail, customer info, and rep name',
    },
    {
      unit: 'Subqueries & Common Table Expressions',
      subtopics: ['Correlated vs uncorrelated subqueries', 'WITH clause (CTE) for readability', 'Recursive CTEs for hierarchical data'],
      conceptTask: 'Study when CTE is better than subquery — readability, reusability, and performance cases',
      practiceTask: 'Rewrite 5 nested subqueries as CTEs — evaluate readability improvement',
      implTask: 'Write a recursive CTE to traverse a category hierarchy tree and display full path for each leaf node',
    },
    {
      unit: 'Window Functions & Analytical Queries',
      subtopics: ['ROW_NUMBER, RANK, DENSE_RANK, and NTILE', 'LAG, LEAD, FIRST_VALUE, and LAST_VALUE', 'PARTITION BY and ROWS/RANGE frame specification'],
      conceptTask: 'Study window function frame clauses — draw diagrams for ROWS BETWEEN 1 PRECEDING AND CURRENT ROW',
      practiceTask: 'Solve: running total, month-over-month growth %, top 3 per category, 7-day moving average',
      implTask: 'Build a cohort retention analysis query — show what % of users return in each subsequent week',
    },
    {
      unit: 'Indexes, EXPLAIN & Query Performance',
      subtopics: ['B-tree index internals and when indexes help', 'EXPLAIN ANALYZE output interpretation', 'Composite index design and selectivity'],
      conceptTask: 'Read PostgreSQL Index Types documentation — understand partial indexes and covering indexes',
      practiceTask: 'Run EXPLAIN ANALYZE on 5 slow queries — identify missing indexes and add them',
      implTask: 'Optimise a 10-second query to under 100ms — document every change and its measured impact',
    },
    {
      unit: 'Schema Design & Normalisation',
      subtopics: ['1NF, 2NF, 3NF rules with worked examples', 'Entity-Relationship diagrams and cardinality notation', 'Denormalisation trade-offs for read performance'],
      conceptTask: 'Study normalisation using the student-course-grade example — identify violations at each form',
      practiceTask: 'Normalise a flat CSV import (3 columns) into 3NF across at least 3 related tables',
      implTask: 'Design a fully normalised schema for an e-commerce system — produce ERD and DDL (CREATE TABLE statements)',
    },
    {
      unit: 'Transactions, ACID & Isolation Levels',
      subtopics: ['ACID properties: Atomicity, Consistency, Isolation, Durability', 'Isolation levels: READ UNCOMMITTED through SERIALIZABLE', 'Deadlock detection and prevention strategies'],
      conceptTask: 'Read PostgreSQL Transaction Isolation documentation — trace a dirty read scenario',
      practiceTask: 'Simulate dirty read and phantom read in a test database — verify isolation level prevents each',
      implTask: 'Write a bank transfer stored procedure with proper transaction control, rollback on error, and deadlock handling',
    },
    {
      unit: 'Capstone — SQL Analytics Project',
      subtopics: ['End-to-end analysis workflow on a real dataset', 'Performance-optimised reporting queries', 'Data storytelling and insight documentation'],
      conceptTask: 'Choose a public dataset: Stack Overflow survey, NYC Taxi, or Kaggle sales data',
      practiceTask: 'Write 15 analysis queries answering real business questions — validate results manually',
      implTask: 'Produce a SQL analytics report: 10 insights, optimised queries with EXPLAIN output, and documented schema',
    },
  ],

  devops: [
    {
      unit: 'Linux Fundamentals & Shell Scripting',
      subtopics: ['File system hierarchy and permission model (chmod, chown)', 'Bash scripting: variables, conditionals, loops, functions', 'cron jobs and essential tools: grep, awk, sed, find'],
      conceptTask: 'Complete Linux Journey: Grasshopper module — take notes on permission bits',
      practiceTask: 'Write 5 bash scripts: backup files, rotate logs, monitor disk usage, parse a CSV, and auto-deploy',
      implTask: 'Build a bash deployment script: pull latest code, run tests, restart service, log outcome',
    },
    {
      unit: 'Git Workflows & Branching Strategies',
      subtopics: ['GitFlow vs trunk-based development trade-offs', 'Interactive rebase, cherry-pick, and bisect', 'Pull request templates and review best practices'],
      conceptTask: 'Read Atlassian Git workflows guide — decide which strategy you would use for a startup vs enterprise',
      practiceTask: 'Practice interactive rebase on a 10-commit branch — squash, reword, and reorder commits',
      implTask: 'Set up GitFlow on a sample project with proper branch naming, PR templates, and semantic versioning tags',
    },
    {
      unit: 'Docker & Container Fundamentals',
      subtopics: ['Image layers, container lifecycle, and the Docker daemon', 'Dockerfile best practices and multi-stage builds', 'Volumes, networks, and container communication'],
      conceptTask: 'Read Docker\'s official Get Started tutorial — trace a request from build to run',
      practiceTask: 'Dockerise 2 applications — compare single-stage vs multi-stage image sizes',
      implTask: 'Write a multi-stage Dockerfile for a Spring Boot app — final image must be under 200MB',
    },
    {
      unit: 'Docker Compose & Local Service Orchestration',
      subtopics: ['Compose services, depends_on, and startup order', 'Environment variables, .env files, and secrets', 'Health checks, restart policies, and named volumes'],
      conceptTask: 'Study Docker Compose networking — understand how services resolve each other by name',
      practiceTask: 'Build a local stack with Compose: Spring Boot app + PostgreSQL + Redis with health checks',
      implTask: 'Write a production-like Compose file with health checks, named volumes, and environment variable separation',
    },
    {
      unit: 'CI/CD with GitHub Actions',
      subtopics: ['Workflow YAML: triggers, jobs, steps, and matrix', 'Build, test, lint, and Docker publish pipelines', 'Environment secrets and deployment approvals'],
      conceptTask: 'Read GitHub Actions: Understanding workflows — map each concept to a Jenkins equivalent',
      practiceTask: 'Create a CI pipeline that builds, tests, lints, and reports coverage on every push',
      implTask: 'Add a CD job that builds a Docker image and deploys to a cloud service on merge to main',
    },
    {
      unit: 'Infrastructure as Code with Terraform',
      subtopics: ['HCL syntax: resources, data sources, variables, outputs', 'State management and remote backend (S3 + DynamoDB)', 'Plan, apply, destroy workflow'],
      conceptTask: 'Complete the HashiCorp Terraform: Get Started (AWS) tutorial — note idempotency behaviour',
      practiceTask: 'Write Terraform to provision a VPC, subnet, security group, and EC2 instance',
      implTask: 'Deploy a complete infrastructure stack (VPC + EC2 + RDS + IAM roles) using Terraform with remote state',
    },
    {
      unit: 'Kubernetes — Pods, Deployments & Services',
      subtopics: ['Pod, Deployment, Service, ConfigMap, Secret manifests', 'kubectl commands for deploy, scale, logs, and exec', 'Namespaces, resource limits, and RBAC basics'],
      conceptTask: 'Complete the Kubernetes Basics interactive tutorial on kubernetes.io',
      practiceTask: 'Deploy a Docker image to local Minikube — scale to 3 replicas, observe pod distribution',
      implTask: 'Write Deployment, Service, ConfigMap, and HorizontalPodAutoscaler manifests for a Spring Boot app',
    },
    {
      unit: 'Monitoring & Alerting with Prometheus & Grafana',
      subtopics: ['Prometheus data model and scrape configuration', 'PromQL: rate, sum, histogram_quantile', 'Grafana dashboards and Alertmanager rules'],
      conceptTask: 'Study Prometheus data model — understand labels and the difference between Counter and Gauge',
      practiceTask: 'Set up Prometheus + Grafana locally with Docker Compose — scrape a Spring Actuator endpoint',
      implTask: 'Create a dashboard: request rate, error rate, p95 latency, CPU, and memory — add one alert rule',
    },
    {
      unit: 'AWS Core Services & IAM',
      subtopics: ['EC2, S3, RDS, ELB, and CloudFront fundamentals', 'IAM roles, policies, and least-privilege principle', 'VPC, subnets, security groups, and NACLs'],
      conceptTask: 'Complete AWS Cloud Practitioner Essentials (free digital training)',
      practiceTask: 'Deploy a static site to S3 + CloudFront via AWS CLI — add a custom domain',
      implTask: 'Build a production-ready EC2 + RDS + ELB stack with proper IAM roles — no root credentials used',
    },
    {
      unit: 'Security, Scanning & Secrets Management',
      subtopics: ['Container scanning with Trivy — CVE severity levels', 'SAST in CI pipelines', 'Secrets management: HashiCorp Vault or AWS Secrets Manager'],
      conceptTask: 'Study OWASP Top 10 — map each vulnerability to a DevOps control that prevents it',
      practiceTask: 'Add Trivy container scanning to GitHub Actions — fail build on HIGH or CRITICAL CVEs',
      implTask: 'Migrate all hardcoded credentials to Vault or AWS Secrets Manager in a sample application',
    },
    {
      unit: 'Capstone — Full CI/CD Production Pipeline',
      subtopics: ['End-to-end pipeline design from commit to production', 'Blue/green or canary deployment strategy', 'Automated rollback on failed health check'],
      conceptTask: 'Document your complete pipeline architecture with all stages, tools, and failure modes',
      practiceTask: 'Write a post-mortem for a simulated deployment failure — identify root cause and preventive fix',
      implTask: 'Ship: Dockerised build → GitHub Actions CI → Kubernetes deploy → Grafana monitoring → Slack alert on failure',
    },
  ],

  python: [
    {
      unit: 'Python Environment & Core Syntax',
      subtopics: ['pyenv, pip, and venv — environment isolation', 'Variables, control flow, and functions', '*args, **kwargs, and default parameters'],
      conceptTask: 'Read Python.org official tutorial Chapters 1–5 — note the GIL and reference counting',
      practiceTask: 'Write 10 functions covering every basic data type, control structure, and parameter style',
      implTask: 'Build a command-line number guessing game with difficulty levels and input validation',
    },
    {
      unit: 'Python Data Structures & Comprehensions',
      subtopics: ['list, tuple, set, dict — when to use each', 'List and dict comprehensions, generator expressions', 'collections module: defaultdict, Counter, deque, namedtuple'],
      conceptTask: 'Study Python\'s data model — understand __len__, __getitem__, and the iterator protocol',
      practiceTask: 'Solve 10 problems using each data structure — include sets for deduplication and dicts for grouping',
      implTask: 'Build a word frequency analyser: read a text file, count words, show top 20 — use Counter and defaultdict',
    },
    {
      unit: 'Object-Oriented Python',
      subtopics: ['Classes, inheritance, and super() — MRO', '__init__, __repr__, __eq__, __hash__ dunder methods', 'dataclasses, @property, and class vs static methods'],
      conceptTask: 'Study Python Data Model chapter — understand the descriptor protocol and attribute lookup',
      practiceTask: 'Implement a Card/Deck simulation using OOP with full dunder method support',
      implTask: 'Build a polymorphic shapes library using abc.ABC — Circle, Rectangle, Triangle with area() and perimeter()',
    },
    {
      unit: 'File I/O, Error Handling & Context Managers',
      subtopics: ['open(), pathlib.Path, and file modes', 'try/except/else/finally and custom exception hierarchy', 'Context managers: with statement and __enter__/__exit__'],
      conceptTask: 'Study the context manager protocol — implement one without contextlib',
      practiceTask: 'Write a CSV parser and JSON serialiser with full error handling and informative error messages',
      implTask: 'Build a log file analyser: parse structured logs, aggregate errors by type, export summary as JSON',
    },
    {
      unit: 'Functional Python — Decorators & Itertools',
      subtopics: ['map, filter, functools.reduce', 'itertools: chain, product, groupby, islice', 'Decorators: wraps, stacking, and parametrised decorators'],
      conceptTask: 'Study the decorator pattern — manually desugar @timer on a function without using @',
      practiceTask: 'Write 5 production-quality decorators: timer, retry with backoff, memoize, validate args, log call',
      implTask: 'Refactor a data processing pipeline to use functional composition — no mutable state',
    },
    {
      unit: 'Concurrency — Threading, Multiprocessing & Asyncio',
      subtopics: ['GIL implications for threading vs multiprocessing', 'async/await and the event loop', 'aiohttp for concurrent HTTP — connection pooling'],
      conceptTask: 'Study the Python GIL — establish when threading, multiprocessing, and asyncio each win',
      practiceTask: 'Benchmark threading vs asyncio for 100 concurrent HTTP requests — document throughput and latency',
      implTask: 'Build an async web scraper: fetch 50 URLs concurrently with aiohttp, rate-limit to 10 req/s, export results',
    },
    {
      unit: 'Testing with pytest & Mocking',
      subtopics: ['pytest fixtures, markers, and parametrize', 'unittest.mock — MagicMock and patch', 'pytest-cov for coverage and branch analysis'],
      conceptTask: 'Read pytest documentation: How to write and report tests — focus on fixture scope',
      practiceTask: 'Write 18 tests for a utility module — use fixtures for setup, parametrize for edge cases',
      implTask: 'Achieve 90%+ branch coverage on a data-processing module — mock all external I/O',
    },
    {
      unit: 'REST APIs with FastAPI',
      subtopics: ['Path operations, Pydantic request/response models', 'Dependency injection and OAuth2 password flow', 'Background tasks, middleware, and exception handlers'],
      conceptTask: 'Read FastAPI official tutorial: User Guide — first 12 pages including Pydantic integration',
      practiceTask: 'Build a CRUD API for a /tasks resource with full Pydantic validation and correct HTTP status codes',
      implTask: 'Ship a FastAPI app with JWT auth, SQLAlchemy ORM, Alembic migrations, and Swagger UI documentation',
    },
    {
      unit: 'Data Analysis with Pandas',
      subtopics: ['DataFrame and Series — creation and indexing', 'groupby, merge, and pivot_table operations', 'Missing data handling and dtype optimisation'],
      conceptTask: 'Read 10 Minutes to Pandas (official guide) — run every example interactively',
      practiceTask: 'Load a real CSV dataset and perform 10 transform, filter, and aggregate operations',
      implTask: 'Analyse a public dataset and produce a summary report with 8 key findings and supporting queries',
    },
    {
      unit: 'Capstone — Packaged Python Application',
      subtopics: ['src layout and pyproject.toml packaging', 'CLI with Click or Typer — commands and options', 'Publishing to PyPI or GitHub Packages'],
      conceptTask: 'Study Python project layout best practices — src layout vs flat layout trade-offs',
      practiceTask: 'Write full documentation: docstrings for every public function and a complete README',
      implTask: 'Package and publish a complete CLI tool or API — includes CI, coverage badge, and a GitHub release',
    },
  ],

  _default: [
    {
      unit: 'Environment Setup & Core Concepts',
      subtopics: ['Tooling, package manager, and IDE setup', 'Core language primitives and syntax', 'Basic programme structure and entry point'],
      conceptTask: 'Read the official getting-started documentation end to end',
      practiceTask: 'Complete 5 beginner exercises that exercise every core syntax element',
      implTask: 'Build a complete hello-world programme with user input, computation, and formatted output',
    },
    {
      unit: 'Data Structures & Type System',
      subtopics: ['Built-in data structures and their performance characteristics', 'Type system and type safety mechanisms', 'Common operations, iteration, and mutation patterns'],
      conceptTask: 'Study data structure selection criteria — time complexity comparison table',
      practiceTask: 'Implement 6 operations on each core data structure: insert, delete, search, sort, merge, iterate',
      implTask: 'Build a data management utility choosing the most appropriate structure for each operation',
    },
    {
      unit: 'Control Flow, Functions & Modular Design',
      subtopics: ['Conditionals, loops, and early exit patterns', 'Function design, scope, and side effects', 'Recursion and iteration trade-offs'],
      conceptTask: 'Study function decomposition and single-responsibility principle',
      practiceTask: 'Refactor a 50-line function into 5 smaller composable functions',
      implTask: 'Build a recursive problem solver (tree traversal, sorting, or dynamic programming problem)',
    },
    {
      unit: 'Object-Oriented Design Principles',
      subtopics: ['Classes, encapsulation, and inheritance', 'Interfaces and polymorphism', 'SOLID principles overview with examples'],
      conceptTask: 'Study all 5 SOLID principles with one code example each',
      practiceTask: 'Design a class hierarchy for a real-world domain — draw a UML diagram',
      implTask: 'Implement the full domain model with unit tests proving correct behaviour',
    },
    {
      unit: 'Error Handling & Defensive Programming',
      subtopics: ['Exception types, hierarchy, and propagation', 'Fail-fast vs defensive programming philosophy', 'Logging, structured output, and observability basics'],
      conceptTask: 'Read about fail-fast vs defensive programming — establish a personal decision framework',
      practiceTask: 'Add meaningful error handling to 5 existing functions — verify all error paths with tests',
      implTask: 'Build a robust CLI application with proper error messages, exit codes, and logging',
    },
    {
      unit: 'Testing — Unit, Integration & Coverage',
      subtopics: ['Test structure: Arrange-Act-Assert pattern', 'Test isolation, mocking, and stubbing', 'Coverage metrics and mutation testing concepts'],
      conceptTask: 'Read Martin Fowler\'s Test Pyramid article — identify your current testing gaps',
      practiceTask: 'Write 12 unit tests for a module — include happy path, edge cases, and error paths',
      implTask: 'Achieve 80%+ coverage on a core module — fix every uncovered branch',
    },
    {
      unit: 'Design Patterns & Code Quality',
      subtopics: ['3 key design patterns applicable to the topic', 'Code review checklist and static analysis', 'Refactoring techniques and boy-scout rule'],
      conceptTask: 'Study 3 design patterns with UML diagram and before/after code examples',
      practiceTask: 'Apply one pattern to a piece of existing code — measure the improvement',
      implTask: 'Perform a structured refactoring session on a 150-line module — document every change',
    },
    {
      unit: 'Performance Analysis & Optimisation',
      subtopics: ['Profiling tools and benchmarking methodology', 'Algorithmic improvements vs micro-optimisations', 'Caching strategies and memoisation'],
      conceptTask: 'Read performance optimisation guide for the technology — find 5 actionable tips',
      practiceTask: 'Profile a programme — identify and document the top 3 bottlenecks',
      implTask: 'Optimise the primary bottleneck — measure and document the improvement with benchmarks',
    },
    {
      unit: 'External Integration & Configuration',
      subtopics: ['Third-party library integration patterns', 'Configuration management and environment variables', 'Dependency injection and inversion of control'],
      conceptTask: 'Study the ports-and-adapters (hexagonal) architecture pattern',
      practiceTask: 'Integrate one external API into an existing project with proper abstraction',
      implTask: 'Build a project that integrates two external services cleanly — abstract both behind interfaces',
    },
    {
      unit: 'Documentation & Developer Experience',
      subtopics: ['Inline documentation standards and docstrings', 'README structure and API documentation', 'Linting, formatting, and pre-commit hooks'],
      conceptTask: 'Study documentation-as-code principles and docs-first API design',
      practiceTask: 'Write comprehensive documentation for every public function in a module',
      implTask: 'Set up linting, formatting, and pre-commit hooks — zero warnings on the entire codebase',
    },
    {
      unit: 'Project Architecture & Scalable Structure',
      subtopics: ['Folder structure conventions and co-location', 'Module boundaries and dependency direction rules', 'Feature flags, versioning, and backwards compatibility'],
      conceptTask: 'Study clean architecture and the dependency rule — draw a layer diagram',
      practiceTask: 'Restructure an existing project to enforce proper module boundaries',
      implTask: 'Design and document the architecture of a medium-sized project — include an ADR (Architecture Decision Record)',
    },
    {
      unit: 'Capstone — Complete Project & Deployment',
      subtopics: ['End-to-end feature implementation from spec to ship', 'Deployment, CI/CD, and release management', 'Portfolio presentation and technical write-up'],
      conceptTask: 'Write formal acceptance criteria for each feature before building',
      practiceTask: 'Complete a structured peer review — address every comment before merging',
      implTask: 'Ship a fully working, documented, and deployed project — clean GitHub repo with CI badge and live demo link',
    },
  ],
}


// ─────────────────────────────────────────────────────────────
// SECTION 4: Topic Resolver & Phase Labels
// ─────────────────────────────────────────────────────────────

const TOPIC_ALIASES = {
  java:           ['java', 'java backend', 'core java', 'java programming', 'java development', 'java backend development', 'java se', 'java ee'],
  spring:         ['spring', 'spring boot', 'spring framework', 'spring mvc', 'spring security', 'springboot', 'spring data', 'spring cloud'],
  dsa:            ['dsa', 'data structures', 'algorithms', 'data structures and algorithms', 'leetcode', 'competitive programming', 'ds&a', 'coding interview'],
  react:          ['react', 'reactjs', 'react.js', 'react frontend', 'react development', 'react hooks'],
  'system design':['system design', 'distributed systems', 'software architecture', 'hld', 'high level design', 'system architecture', 'distributed computing'],
  devops:         ['devops', 'ci/cd', 'cloud', 'kubernetes', 'docker', 'aws', 'infrastructure', 'platform engineering', 'sre', 'site reliability'],
  sql:            ['sql', 'database', 'databases', 'postgresql', 'mysql', 'rdbms', 'relational database', 'sql server', 'oracle'],
  python:         ['python', 'python programming', 'python backend', 'fastapi', 'django', 'flask', 'python development'],
}

const resolveCurriculumKey = (topic) => {
  const t = topic.toLowerCase().trim()
  for (const [key, aliases] of Object.entries(TOPIC_ALIASES)) {
    if (aliases.some((alias) => t.includes(alias) || alias.includes(t))) return key
  }
  return '_default'
}

const getPhaseLabel = (unitIndex, totalUnits) => {
  const pct = unitIndex / Math.max(totalUnits - 1, 1)
  if (pct < 0.22) return 'Foundation'
  if (pct < 0.44) return 'Core Concepts'
  if (pct < 0.66) return 'Practical Application'
  if (pct < 0.85) return 'Integration & Projects'
  return 'Review & Capstone'
}

// ─── Level-based unit selection ───────────────────────────────
// Instead of slicing N% from start (blind skip), we:
//   - Beginner:      Full curriculum
//   - Intermediate:  Remove pure-basics units (first 15%), keep the rest
//   - Advanced:      Remove basics+intro (first 30%), weight toward end
const levelSelectUnits = (units, level) => {
  if (!units || units.length === 0) return units
  const n = units.length
  if (level === 'Intermediate' && n > 4) {
    // Remove first ~15% (the absolute basics) — keep the structured learning
    return units.slice(Math.floor(n * 0.15))
  }
  if (level === 'Advanced' && n > 5) {
    // Remove first ~30% and focus on integration + capstone units
    return units.slice(Math.floor(n * 0.30))
  }
  return units // Beginner: full curriculum
}

// ─── Week builder (uses level shaping) ───────────────────────
function buildWeek(weekNum, unit, unitIndex, totalUnits, mods, goalList, dailyHours, level) {
  const phase = getPhaseLabel(unitIndex, totalUnits)
  const tasks = applyLevelShaping(unit, level, mods)

  return {
    week:         weekNum,
    title:        unit.unit,
    phase,
    subtopics:    unit.subtopics || [],
    dailyTasks:   tasks.map((t) => ({
      id:       genId('wt'),
      type:     t.type,
      text:     t.text,
      xpReward: t.xpReward,
      priority: t.priority,
      done:     false,
    })),
    project:      unit.implTask,
    checkpoint:   `Can you explain "${unit.unit}" clearly and demonstrate the implementation without looking at notes?`,
    hoursPlanned: +((dailyHours || 2) * 7 * (LEVEL_CONFIG[level]?.weeklyHoursMultiplier || 1.0)).toFixed(1),
    // Execution metadata
    started:      false,
    taskCategory: mods.category || 'Learning',
  }
}

// ─── Extension week builder ───────────────────────────────────
function buildExtensionWeek(weekNum, unit, extIdx, unitIndex, totalUnits, dailyHours, goalList, level) {
  const phase    = getPhaseLabel(unitIndex, totalUnits)
  const suffixes = ['Deep Practice', 'Reinforcement & Edge Cases', 'Code Review & Optimisation', 'Extension & Exploration']
  const suffix   = suffixes[extIdx % suffixes.length]
  const isJobMode = goalList.some((g) => g === 'Job Preparation' || g === 'Interview Preparation')
  const levelCfg  = LEVEL_CONFIG[level] || LEVEL_CONFIG.Beginner
  const baseXP    = levelCfg.xpBase || 50

  const tasks = [
    {
      id:       genId('wt'),
      type:     'concept',
      text:     `Review your notes from "${unit.unit}" — fill any gaps before moving forward`,
      xpReward: Math.round(baseXP * 0.8),
      priority: 'Medium',
      done:     false,
    },
    {
      id:       genId('wt'),
      type:     'practice',
      text:     isJobMode
        ? `Solve 3 fresh interview problems on "${unit.unit}" under timed conditions (no hints)`
        : `Find and fix one bug or quality issue in last week's implementation`,
      xpReward: Math.round(baseXP * 1.0),
      priority: 'High',
      done:     false,
    },
    {
      id:       genId('wt'),
      type:     'implementation',
      text:     `Extend the "${unit.unit}" deliverable — add a meaningful feature or refactor for production quality`,
      xpReward: Math.round(baseXP * 1.1),
      priority: 'High',
      done:     false,
    },
  ]

  return {
    week:         weekNum,
    title:        `${unit.unit} — ${suffix}`,
    phase,
    subtopics: [
      `Revisit the hardest part of: ${unit.subtopics?.[0] || unit.unit}`,
      'Edge cases, error scenarios, and boundary conditions',
      isJobMode ? 'Timed mock problem on this topic' : 'Self code review against a checklist',
    ],
    dailyTasks:   tasks,
    project:      `Extended: improve the "${unit.unit}" deliverable`,
    checkpoint:   `Can you solve a fresh problem about "${unit.unit}" without referencing previous code?`,
    hoursPlanned: +((dailyHours || 2) * 7).toFixed(1),
    started:      false,
    taskCategory: isJobMode ? 'Career' : 'Learning',
  }
}

// ─── Main generator ───────────────────────────────────────────
/**
 * generatePlan(form) → plan object
 */
export const generatePlan = (form) => {
  const { topic, level, dailyHours, duration, durationUnit, goals } = form
  const goalList = Array.isArray(goals) && goals.length > 0 ? goals : ['Skill Mastery']

  // 1. Normalise to weeks
  const rawWeeks =
    durationUnit === 'Days'   ? Math.ceil((parseInt(duration) || 7) / 7)  :
    durationUnit === 'Months' ? (parseInt(duration) || 1) * 4              :
    durationUnit === 'Years'  ? (parseInt(duration) || 1) * 52             :
    parseInt(duration) || 4
  const totalWeeks = Math.min(Math.max(rawWeeks, 1), 52)

  // 2. Pick curriculum — level-based unit selection (no blind slicing)
  const key            = resolveCurriculumKey(topic)
  const rawCurriculum  = CURRICULA[key] || CURRICULA['_default']
  const units          = levelSelectUnits([...rawCurriculum], level)

  // 3. Merge ALL goal modifiers
  const mods = mergeGoalModifiers(goalList)

  // 4. Slot units into weeks
  const weeks = []

  if (totalWeeks <= units.length) {
    const step = units.length / totalWeeks
    for (let i = 0; i < totalWeeks; i++) {
      const uIdx = Math.floor(i * step)
      weeks.push(buildWeek(i + 1, units[uIdx], uIdx, units.length, mods, goalList, dailyHours, level))
    }
  } else {
    let weekNum      = 1
    const base       = Math.floor(totalWeeks / units.length)
    const extraSlots = totalWeeks - base * units.length

    for (let u = 0; u < units.length && weekNum <= totalWeeks; u++) {
      weeks.push(buildWeek(weekNum++, units[u], u, units.length, mods, goalList, dailyHours, level))
      const extras = base - 1 + (u < extraSlots ? 1 : 0)
      for (let e = 0; e < extras && weekNum <= totalWeeks; e++) {
        weeks.push(buildExtensionWeek(weekNum++, units[u], e, u, units.length, dailyHours, goalList, level))
      }
    }
  }

  // 5. Metadata
  const GOAL_FOCUS_TEXT = {
    'Job Preparation':          'interview-ready projects and coding practice',
    'Internship Search':        'portfolio building and outreach',
    'Skill Mastery':            'deep conceptual understanding',
    'Project Development':      'end-to-end project delivery',
    'Interview Preparation':    'algorithms, system design, and mock sessions',
    'Open Source Contribution': 'codebase reading and pull request contributions',
  }
  const focusText = goalList.map((g) => GOAL_FOCUS_TEXT[g] || g).join('; ')

  const m25 = weeks[Math.floor(weeks.length * 0.25)]
  const m50 = weeks[Math.floor(weeks.length * 0.50)]
  const m75 = weeks[Math.floor(weeks.length * 0.75)]
  const mEnd = weeks[weeks.length - 1]

  const projectSuggestions = [
    `${topic}: full CRUD REST API with authentication and role-based access control`,
    `${topic}: CLI tool that automates a real workflow problem`,
    `${topic}: integration project connecting two external services or APIs`,
  ]
  if (goalList.includes('Open Source Contribution')) {
    projectSuggestions.push(`Contribute a feature or fix to an open-source ${topic} repository`)
  }
  if (goalList.some((g) => g === 'Job Preparation' || g === 'Interview Preparation')) {
    projectSuggestions.push(`${topic}: end-to-end portfolio project with documented architecture decisions`)
  }

  return {
    id:           genId('plan'),
    title:        `${topic} — ${goalList.slice(0, 2).join(' + ')}`,
    topic,
    level,
    goals:        goalList,
    dailyHours:   +(dailyHours || 2),
    duration:     parseInt(duration) || 4,
    durationUnit: durationUnit || 'Weeks',
    totalWeeks:   weeks.length,
    // Expose merged modifier metadata
    goalFocus:    mods.focusList?.join("; ") || focusText,
    taskCategory: mods.category,
    overview: `A ${weeks.length}-week ${level.toLowerCase()} roadmap for ${topic} focused on ${focusText}. Study budget: ${dailyHours}h/day. Every week covers unique topics with progressive tasks tailored for ${level} level.`,
    milestones: [
      m25  ? `Week ${m25.week}: Complete "${m25.title}"` : 'Complete the first quarter',
      m50  ? `Week ${m50.week}: Build and commit a working project using ${topic}` : 'Complete half the plan',
      m75  ? `Week ${m75.week}: Finish practical implementation phase` : 'Complete 75%',
      mEnd ? `Week ${mEnd.week}: Achieve ${level}-level proficiency — ready for ${goalList[0]}` : 'Complete the plan',
    ],
    weeks,
    revisionStrategy: `Weekly (Sunday): spend 30 minutes reviewing notes and redoing one exercise from scratch. Bi-weekly: revisit Week 1 deliverable. Monthly: complete a timed mock challenge without notes.`,
    projectSuggestions,
    practiceExercises: [
      ...goalList.map((g) => GOAL_FOCUS_TEXT[g] ? `${g}: 30-min focused session daily` : g),
      'Build in public — post weekly progress to GitHub or LinkedIn',
      'Find an accountability partner to review each week\'s deliverable',
    ],
    // Execution settings
    requireWeekCompletion: LEVEL_CONFIG[level]?.unlockRequired || false,
    isAI:      false,
    isDefault: false,
    createdAt: today(),
    updatedAt: today(),
  }
}

export const buildDefaultPlan = () => generatePlan({
  topic:        'Java Backend Development',
  level:        'Beginner',
  dailyHours:   3,
  duration:     12,
  durationUnit: 'Weeks',
  goals:        ['Job Preparation', 'Skill Mastery'],
})

export const generateMockPlan = generatePlan
