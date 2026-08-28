// questions.js
// Questions Database & Local Fallback Response Evaluator

const QUESTION_BANK = {
  "software_engineer": {
    "technical": {
      "junior": [
        {
          "id": "swe_tech_jr_1",
          "question": "Can you explain the difference between 'let', 'const', and 'var' in JavaScript?",
          "keywords": ["scope", "block", "function", "hoist", "reassign", "redeclare"],
          "modelAnswer": "'var' is function-scoped and hoisted, allowing redeclaration. 'let' and 'const' are block-scoped. 'let' allows reassignment, whereas 'const' creates a read-only reference that cannot be reassigned."
        },
        {
          "id": "swe_tech_jr_2",
          "question": "What is the DOM and how does it work?",
          "keywords": ["document object model", "tree", "node", "html", "javascript", "browser", "manipulate"],
          "modelAnswer": "The DOM stands for Document Object Model. It is a programming interface for HTML and XML documents. It represents the page structure as a tree of nodes, allowing languages like JavaScript to dynamically access and update the content, structure, and style of the document."
        },
        {
          "id": "swe_tech_jr_3",
          "question": "Explain what REST APIs are and what HTTP methods are commonly used.",
          "keywords": ["representational state transfer", "stateless", "http", "get", "post", "put", "delete", "resource"],
          "modelAnswer": "REST stands for Representational State Transfer. It is an architectural style for design networked applications that uses HTTP. Common methods are GET (retrieve), POST (create), PUT (update), and DELETE (remove). It relies on a stateless relationship between client and server."
        }
      ],
      "mid": [
        {
          "id": "swe_tech_mid_1",
          "question": "What is event delegation in JavaScript and why is it useful?",
          "keywords": ["bubble", "propagate", "event listener", "parent", "target", "memory", "dynamic"],
          "modelAnswer": "Event delegation is a technique where a single event listener is attached to a parent element instead of adding multiple listeners to individual child elements. It works because of event bubbling. It saves memory and handles dynamically added children automatically."
        },
        {
          "id": "swe_tech_mid_2",
          "question": "Explain closures in JavaScript and provide a practical use case.",
          "keywords": ["closure", "lexical scope", "outer", "inner", "encapsulate", "private variables", "state"],
          "modelAnswer": "A closure is the combination of a function bundled together with references to its surrounding state (the lexical environment). In other words, an inner function has access to the outer function's variables even after the outer function has returned. A common use case is data privacy (creating private variables) or function factories."
        },
        {
          "id": "swe_tech_mid_3",
          "question": "How does the 'this' keyword behave in JavaScript? How do call, apply, and bind affect it?",
          "keywords": ["context", "arrow function", "global", "bind", "call", "apply", "execute", "object"],
          "modelAnswer": "In JavaScript, 'this' refers to the object that is executing the current function (its invocation context). Arrow functions do not have their own 'this' and capture it from the lexical scope. Call and Apply execute the function immediately with a specified 'this' (Apply takes arguments as an array), while Bind returns a new function with the context permanently bound."
        }
      ],
      "senior": [
        {
          "id": "swe_tech_sr_1",
          "question": "Describe JavaScript's prototype-based inheritance and how it differs from class-based inheritance.",
          "keywords": ["prototype", "chain", "lookup", "constructor", "duplication", "shadowing", "class"],
          "modelAnswer": "JavaScript uses prototypal inheritance, where objects inherit properties directly from other objects via a prototype chain. When a property is accessed, JS looks it up the chain. In contrast, class-based inheritance uses blueprints (classes) to instantiate objects, copying descriptions, which can lead to rigid hierarchies."
        },
        {
          "id": "swe_tech_sr_2",
          "question": "What is the Event Loop in JavaScript, and how do microtasks and macrotasks differ?",
          "keywords": ["event loop", "call stack", "callback queue", "microtask", "macrotask", "promise", "setTimeout", "non-blocking"],
          "modelAnswer": "The Event Loop allows JS to perform non-blocking I/O operations by offloading tasks to the system kernel when possible. The call stack runs code. When empty, the event loop processes the microtask queue (Promises, MutationObservers) completely, before executing a single macrotask (setTimeout, setInterval, I/O) from the callback queue."
        },
        {
          "id": "swe_tech_sr_3",
          "question": "Explain performance optimization techniques for a modern web application.",
          "keywords": ["minify", "bundle", "code splitting", "lazy load", "cache", "cdn", "critical path", "repaint", "reflow"],
          "modelAnswer": "Web performance can be optimized via code splitting (lazy loading), asset minification/compression, leveraging CDNs, using proper caching headers, reducing DOM size, minimizing browser reflows/repaints, optimizing images (WebP/responsive sizes), and deferring non-critical scripts."
        }
      ]
    },
    "behavioral": {
      "junior": [
        {
          "id": "swe_beh_jr_1",
          "question": "Tell me about a time you had to learn a new technology quickly to solve a problem. How did you go about it?",
          "keywords": ["learn", "resource", "tutorial", "practice", "documentation", "ask", "adapt"],
          "modelAnswer": "A good response follows the STAR method: Situation (project needs), Task (technology needed), Action (documentation, online courses, building a small prototype, asking peers), Result (delivered the feature on time, gained a new tool in the tech stack)."
        },
        {
          "id": "swe_beh_jr_2",
          "question": "Describe a situation where you had a disagreement with a team member. How did you resolve it?",
          "keywords": ["conflict", "listen", "compromise", "constructive", "perspective", "respect", "align"],
          "modelAnswer": "A good answer details active listening to understand the other developer's perspective, focusing on the technical trade-offs (using data/metrics) rather than personal differences, and arriving at a collaborative solution that benefits the product."
        }
      ],
      "mid": [
        {
          "id": "swe_beh_mid_1",
          "question": "Describe a challenging technical problem you solved recently. What was your approach?",
          "keywords": ["debug", "root cause", "analysis", "trace", "isolation", "performance", "metric"],
          "modelAnswer": "Use the STAR method: describe a complex bug or performance bottleneck, how you systematically isolated the problem (using profiling, logs, or bisecting code), the code fix applied, and the measurable outcome (e.g., latency dropped by 30%)."
        },
        {
          "id": "swe_beh_mid_2",
          "question": "How do you handle receiving critical feedback on your code during code reviews?",
          "keywords": ["feedback", "growth", "improvement", "objectivity", "standard", "learn", "open-minded"],
          "modelAnswer": "Explain that code reviews are about code quality, not personal worth. Detail how you review the feedback objectively, discuss constructive suggestions, ask clarifying questions if needed, and apply the lessons to write cleaner code next time."
        }
      ],
      "senior": [
        {
          "id": "swe_beh_sr_1",
          "question": "Tell me about a time you had to lead a technical initiative or mentor a junior team member. What was the impact?",
          "keywords": ["mentor", "lead", "initiative", "guide", "empower", "documentation", "structure", "growth"],
          "modelAnswer": "Focus on how you designed the path for implementation, delegated tasks to empower others, held mentoring sessions/pair programming, and established coding standards that improved the overall velocity and quality of the engineering team."
        },
        {
          "id": "swe_beh_sr_2",
          "question": "How do you manage technical debt in a fast-paced environment where product features are prioritized?",
          "keywords": ["tech debt", "prioritize", "negotiate", "refactor", "advocate", "trade-off", "business value"],
          "modelAnswer": "Discuss communicating tech debt consequences in business terms (e.g., slower velocity, higher bug rate). Explain how you allocate a fixed % of sprints for technical maintenance, integrate refactoring into feature delivery, and maintain a tech debt backlog."
        }
      ]
    },
    "system_design": {
      "junior": [
        {
          "id": "swe_sys_jr_1",
          "question": "What is the role of a cache in a system design, and when would you use one?",
          "keywords": ["caching", "redis", "latency", "database", "read-heavy", "expiry", "eviction", "memcached"],
          "modelAnswer": "A cache is a high-speed data storage layer which stores a subset of data so that future requests for that data are served faster than accessing the primary database. It's ideal for read-heavy workloads, saving database resources. Invalidation strategies (e.g., TTL, LRU eviction) must be considered."
        }
      ],
      "mid": [
        {
          "id": "swe_sys_mid_1",
          "question": "How would you design a rate limiter for a public API?",
          "keywords": ["rate limit", "token bucket", "sliding window", "redis", "middleware", "429", "scalability"],
          "modelAnswer": "Explain the token bucket, leaking bucket, or sliding window log algorithms. Mention utilizing Redis for fast, centralized counter storage. Discuss putting it as an API gateway middleware, and returning a HTTP 429 'Too Many Requests' status code."
        }
      ],
      "senior": [
        {
          "id": "swe_sys_sr_1",
          "question": "Design a highly available URL shortening service (like Bit.ly). What are the scaling considerations?",
          "keywords": ["shortener", "hash", "base62", "collision", "unique id", "read-heavy", "redis", "database sharding", "nosql"],
          "modelAnswer": "Discuss conversion flow (Base62 encoding of an auto-incrementing ID). Estimate write vs. read ratios (highly read-heavy). Detail caching redirects using Redis, sharding the database by the hash prefix, running multiple app servers behind a load balancer, and choosing a database (NoSQL like Cassandra or Relational with indexes)."
        }
      ]
    }
  },
  "data_scientist": {
    "technical": {
      "junior": [
        {
          "id": "ds_tech_jr_1",
          "question": "Can you explain the difference between supervised and unsupervised learning?",
          "keywords": ["labeled", "unlabeled", "regression", "classification", "clustering", "features", "target"],
          "modelAnswer": "Supervised learning uses labeled data to train algorithms to classify data or predict outcomes (e.g., linear regression, random forest). Unsupervised learning analyzes and clusters unlabeled datasets to discover hidden patterns (e.g., K-means, PCA)."
        },
        {
          "id": "ds_tech_jr_2",
          "question": "What is overfitting and how do you prevent it in machine learning models?",
          "keywords": ["overfit", "noise", "regularization", "cross-validation", "dropout", "pruning", "variance", "train", "test"],
          "modelAnswer": "Overfitting occurs when a model learns the training data too well, including its noise and outliers, leading to poor generalization on new data. It can be prevented using cross-validation, regularization (L1/L2), simplifying the model, adding more training data, or using dropout/pruning."
        }
      ],
      "mid": [
        {
          "id": "ds_tech_mid_1",
          "question": "What is the curse of dimensionality, and how do dimensionality reduction techniques help?",
          "keywords": ["curse of dimensionality", "sparse", "distance", "pca", "variance", "feature selection", "eigenvalues"],
          "modelAnswer": "The curse of dimensionality refers to various phenomena that arise when analyzing data in high-dimensional spaces that do not occur in low-dimensional settings (e.g., data points become extremely sparse, and distances become equidistant). Dimensionality reduction (like PCA or t-SNE) extracts principal components that capture maximum variance while reducing feature count."
        },
        {
          "id": "ds_tech_mid_2",
          "question": "Explain how a Random Forest model works, and how it differs from standard Decision Trees.",
          "keywords": ["ensemble", "bagging", "bootstrap", "aggregation", "variance", "decision tree", "out-of-bag"],
          "modelAnswer": "A single Decision Tree splits data based on features to make decisions, but is prone to overfitting. A Random Forest is an ensemble method that trains multiple decision trees on different bootstrap samples of the data (bagging) and aggregates their predictions, reducing variance and improving accuracy."
        }
      ],
      "senior": [
        {
          "id": "ds_tech_sr_1",
          "question": "How do you evaluate and select the best model for an imbalanced dataset (e.g., fraud detection)?",
          "keywords": ["imbalanced", "precision", "recall", "f1-score", "roc-auc", "smote", "undersampling", "confusion matrix", "precision-recall curve"],
          "modelAnswer": "Standard accuracy is misleading for imbalanced data. Instead, evaluate using Precision, Recall, F1-Score, and area under the Precision-Recall curve. Techniques to handle imbalance include resampling (SMOTE, random undersampling), cost-sensitive learning (class weights), and choosing algorithms like XGBoost."
        }
      ]
    },
    "behavioral": {
      "junior": [
        {
          "id": "ds_beh_jr_1",
          "question": "Describe a time you had to explain a complex statistical or data insight to a non-technical stakeholder.",
          "keywords": ["visualization", "analogy", "business value", "simplicity", "metrics", "dashboard", "communication"],
          "modelAnswer": "Explain how you avoided heavy math/jargon. Emphasize using clear charts (bar/line charts), translating accuracy improvements into business metrics (like cost savings or conversion rates), and answering stakeholders' practical questions."
        }
      ],
      "mid": [
        {
          "id": "ds_beh_mid_1",
          "question": "Tell me about a project where the data you received was extremely messy or incomplete. How did you handle it?",
          "keywords": ["imputation", "outliers", "data cleaning", "missing values", "domain knowledge", "assumption", "pipeline"],
          "modelAnswer": "Detail how you investigated missingness (MCAR vs MNAR), applied data cleaning/imputation techniques (mean, median, model-based imputation), removed anomalies carefully using domain knowledge, and created robust pipelines to prevent future ingestion issues."
        }
      ],
      "senior": [
        {
          "id": "ds_beh_sr_1",
          "question": "Describe a situation where your model's predictions went against the stakeholders' intuition. How did you manage it?",
          "keywords": ["explainable ai", "shap", "lime", "evidence", "collaboration", "pilot", "hypothesis test"],
          "modelAnswer": "Explain how you validated your model to rule out data leaks, used explainable AI methods (like SHAP values) to show which features drove the decisions, and set up a small A/B test or pilot run to gather real-world evidence to build trust."
        }
      ]
    },
    "system_design": {
      "junior": [
        {
          "id": "ds_sys_jr_1",
          "question": "What is the difference between batch processing and real-time processing of data?",
          "keywords": ["latency", "spark", "kafka", "batch", "streaming", "throughput", "schedule"],
          "modelAnswer": "Batch processing executes high volumes of data at scheduled intervals (e.g., nightly MapReduce jobs), optimizing for throughput. Real-time/stream processing handles data continuously as it arrives (e.g., Apache Kafka, Spark Streaming) for low-latency applications."
        }
      ],
      "mid": [
        {
          "id": "ds_sys_mid_1",
          "question": "How would you design a pipeline to deploy a machine learning model for real-time inference?",
          "keywords": ["api", "flask", "fastapi", "docker", "kubernetes", "latency", "monitoring", "drift", "feature store"],
          "modelAnswer": "The pipeline includes: packaging the trained model in a Docker container, deploying via FastAPI on Kubernetes for auto-scaling, utilizing a feature store for low-latency lookups, and setting up logging/monitoring to track prediction drift and API performance."
        }
      ],
      "senior": [
        {
          "id": "ds_sys_sr_1",
          "question": "Design an enterprise-level recommendation system (e.g., Netflix or Amazon). How do you handle cold-start and scaling?",
          "keywords": ["collaborative filtering", "content-based", "hybrid", "embeddings", "matrix factorization", "cold start", "two-stage", "retrieval", "ranking"],
          "modelAnswer": "Design a two-stage architecture: Retrieval (candidates generated via matrix factorization/vector search) and Ranking (deep learning model predicting CTR). Handle cold-start using metadata/demographics for new items/users. Cache recommendations and use streaming updates for real-time interactions."
        }
      ]
    }
  },
  "product_manager": {
    "technical": {
      "junior": [
        {
          "id": "pm_tech_jr_1",
          "question": "How do you decide between building a feature versus integrating a third-party service?",
          "keywords": ["build vs buy", "core competency", "cost", "time to market", "maintenance", "integration"],
          "modelAnswer": "Analyze 'Build vs Buy' based on: Core value (if it's a unique competitive differentiator, build it), Time-to-Market (buying is faster), and total cost of ownership (developer maintenance vs subscription fees)."
        }
      ],
      "mid": [
        {
          "id": "pm_tech_mid_1",
          "question": "What is an API, and how would you explain it to a non-technical stakeholder?",
          "keywords": ["interface", "contract", "request", "response", "waiter", "communication", "integration"],
          "modelAnswer": "An API is a set of rules that allows different software applications to communicate with each other. Use the restaurant waiter analogy: the client is the customer, the server is the kitchen, and the API is the waiter taking the order and bringing back the food."
        }
      ],
      "senior": [
        {
          "id": "pm_tech_sr_1",
          "question": "How would you assess the technical feasibility and scaling constraints of a real-time multiplayer gaming platform?",
          "keywords": ["latency", "websockets", "concurrency", "load testing", "server capacity", "regional deployment", "infrastructure"],
          "modelAnswer": "Collaborate with engineering leads to evaluate communication protocol constraints (e.g., WebSockets or WebRTC vs HTTP polling), concurrent user benchmarks, database read/write loads, CDN strategies, and regional edge deployments to minimize latency."
        }
      ]
    },
    "behavioral": {
      "junior": [
        {
          "id": "pm_beh_jr_1",
          "question": "Tell me about a time you had to prioritize features for a product release. What framework did you use?",
          "keywords": ["prioritize", "rice", "moscow", "impact", "effort", "stakeholder", "roadmap"],
          "modelAnswer": "Explain utilizing structured frameworks like RICE (Reach, Impact, Confidence, Effort) or MoSCoW. Describe gathering inputs from engineering (effort) and marketing/data (reach/impact) to align the roadmap objectively."
        }
      ],
      "mid": [
        {
          "id": "pm_beh_mid_1",
          "question": "Describe a time when a project launch failed or didn't meet expectations. What did you learn?",
          "keywords": ["post-mortem", "data", "feedback", "pivot", "learning", "hypothesis", "iteration"],
          "modelAnswer": "Detail the context, the metrics that fell short (e.g., low adoption), how you conducted user research and post-mortems to identify the root cause (e.g., poor onboarding, market mismatch), and how you iterated or pivoted based on those insights."
        }
      ],
      "senior": [
        {
          "id": "pm_beh_sr_1",
          "question": "Tell me about a time you had to align multiple stakeholders with conflicting requirements. How did you handle it?",
          "keywords": ["align", "negotiate", "data-driven", "customer focus", "shared goal", "trade-off", "compromise"],
          "modelAnswer": "Detail bringing conflicting groups (e.g., Sales vs Engineering) together by aligning on high-level business goals and the customer journey. Use data-driven experiments or user feedback to resolve debates objectively rather than relying on opinions."
        }
      ]
    },
    "system_design": {
      "junior": [
        {
          "id": "pm_sys_jr_1",
          "question": "What is an MVP (Minimum Viable Product), and how do you design one?",
          "keywords": ["mvp", "feedback loop", "core value", "validate", "assumptions", "scope", "iteration"],
          "modelAnswer": "An MVP is the simplest version of a product that allows a team to collect the maximum amount of validated learning about customers with the least effort. Design it by identifying the core user problem, mapping user flows, stripping non-essential features, and defining clear success metrics."
        }
      ],
      "mid": [
        {
          "id": "pm_sys_mid_1",
          "question": "Design the notification system for a ride-sharing app like Uber.",
          "keywords": ["push notification", "sms", "email", "latency", "reliability", "preferences", "trigger", "real-time"],
          "modelAnswer": "Break down notification triggers (ride accepted, driver arrived). Define channels based on urgency (Push/SMS for real-time updates, Email for receipts). Design the system with a dispatching queue, fallback mechanisms (e.g., SMS if push fails), and a user preferences database."
        }
      ],
      "senior": [
        {
          "id": "pm_sys_sr_1",
          "question": "Design a monetization and subscription system for a global streaming service. What are the key considerations?",
          "keywords": ["payment gateway", "subscription engine", "localization", "currency", "dunning", "fraud", "churn", "compliance"],
          "modelAnswer": "Design must address: localized payment methods (Stripe, Adyen, local wallets), multi-currency billing, a dunning system to handle failed payments gracefully to prevent passive churn, compliance (GDPR, PCI-DSS), and analytics to track metrics like MRR and LTV."
        }
      ]
    }
  },
  "ux_designer": {
    "technical": {
      "junior": [
        {
          "id": "ux_tech_jr_1",
          "question": "What is the difference between UI and UX design?",
          "keywords": ["user interface", "user experience", "visuals", "usability", "wireframe", "journey", "typography"],
          "modelAnswer": "UI (User Interface) focuses on the aesthetic, visual interactive elements of a product (typography, colors, buttons). UX (User Experience) focuses on the overall feel of the journey, structural usability, user research, and how easily a user solves a problem."
        }
      ],
      "mid": [
        {
          "id": "ux_tech_mid_1",
          "question": "What are web accessibility standards (WCAG) and how do you design for them?",
          "keywords": ["wcag", "contrast", "screen reader", "alt text", "keyboard navigation", "aria", "inclusive"],
          "modelAnswer": "WCAG outlines guidelines for making web content accessible (especially to disabled users). Key actions: ensuring color contrast ratios (at least 4.5:1), supporting screen readers with alt text and semantic structures, and design full keyboard-navigation compatibility."
        }
      ],
      "senior": [
        {
          "id": "ux_tech_sr_1",
          "question": "How do you design a cohesive design system for a complex multi-platform product?",
          "keywords": ["design system", "tokens", "components", "figma", "consistency", "scaling", "governance", "cross-platform"],
          "modelAnswer": "A robust design system utilizes design tokens (variables for colors, spacing, typography) mapped to reusable UI components. It requires collaborative alignment between design and engineering, clear documentation, and a governance process to manage updates across platforms."
        }
      ]
    },
    "behavioral": {
      "junior": [
        {
          "id": "ux_beh_jr_1",
          "question": "Tell me about a time you designed a feature based on user feedback. What was the change?",
          "keywords": ["user research", "feedback", "usability test", "iterate", "pain point", "simplicity"],
          "modelAnswer": "Explain gathering qualitative or quantitative user data, identifying a friction point (e.g., high drop-off during checkout), wireframing a simplified solution, testing the new layout, and observing a positive impact on task completion."
        }
      ],
      "mid": [
        {
          "id": "ux_beh_mid_1",
          "question": "Describe a situation where you had to compromise on your ideal design due to technical or business constraints.",
          "keywords": ["compromise", "constraint", "collaboration", "developer", "trade-off", "phase 2", "iteration"],
          "modelAnswer": "Detail collaborating with engineering to understand constraints (e.g., timeline, legacy code performance), negotiating a phased rollout (an MVP design for phase 1, planning enhancements for phase 2), while ensuring the core usability remains intact."
        }
      ],
      "senior": [
        {
          "id": "ux_beh_sr_1",
          "question": "Tell me about a time when user testing completely disproved your initial design hypotheses. How did you react?",
          "keywords": ["hypothesis", "disproven", "usability test", "ego", "pivot", "insights", "learn"],
          "modelAnswer": "Emphasize setting aside personal bias. Describe how usability testing showed users struggled with the layout, how you analyzed their behavioral breakdown, extracted the core structural flaws, and redesigned the concept to align with actual user patterns."
        }
      ]
    },
    "system_design": {
      "junior": [
        {
          "id": "ux_sys_jr_1",
          "question": "What is information architecture (IA), and how do you organize content for a new product?",
          "keywords": ["information architecture", "card sorting", "navigation", "sitemap", "hierarchy", "mental model"],
          "modelAnswer": "IA is the structural organization of information in a product. It is created by conducting card sorting exercises to understand user mental models, creating sitemaps, and design a logical navigation hierarchy that makes content easy to find."
        }
      ],
      "mid": [
        {
          "id": "ux_sys_mid_1",
          "question": "How would you design the search and filtering system for a large e-commerce platform?",
          "keywords": ["faceted search", "filters", "autocomplete", "elastic", "cognitive load", "sorting", "mobile styling"],
          "modelAnswer": "Design faceted search to narrow items by categories/ratings. Implement autocomplete/search suggestions to decrease cognitive load. Ensure filters are easily accessible on mobile (e.g., slide-out panel) and preserve context after applying selections."
        }
      ],
      "senior": [
        {
          "id": "ux_sys_sr_1",
          "question": "Design the user onboarding experience for a complex B2B SaaS platform. How do you drive product adoption?",
          "keywords": ["onboarding", "time to value", "progressive disclosure", "interactive walkthrough", "empty states", "retention", "activation"],
          "modelAnswer": "Optimize for 'Time to Value' (helping users achieve their first core action quickly). Use progressive disclosure (showing details only as needed), replace generic tours with interactive context-driven walkthroughs, utilize beautiful empty states, and track user activation metrics."
        }
      ]
    }
  }
};

/**
 * Local evaluator that acts as a mock LLM feedback generator
 */
function evaluateResponseLocally(questionObj, responseText, timeSpentSeconds) {
  const cleanResponse = responseText.toLowerCase();
  
  // 1. Analyze word count and pace
  const wordCount = responseText.trim() === "" ? 0 : responseText.trim().split(/\s+/).length;
  const wordsPerMinute = timeSpentSeconds > 0 ? Math.round((wordCount / timeSpentSeconds) * 60) : 0;
  
  // 2. Detect filler words
  const fillers = ["um", "uh", "ah", "like", "actually", "basically", "you know", "sort of", "kind of"];
  let fillerCount = 0;
  fillers.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    const matches = responseText.match(regex);
    if (matches) {
      fillerCount += matches.length;
    }
  });

  // 3. Technical keywords check
  const keywords = questionObj.keywords || [];
  let matchedKeywords = [];
  keywords.forEach(kw => {
    if (cleanResponse.includes(kw.toLowerCase())) {
      matchedKeywords.push(kw);
    }
  });

  // 4. Calculate Scores (0-100)
  // Accuracy: Based on keyword match ratio
  let accuracyScore = 0;
  if (keywords.length > 0) {
    accuracyScore = Math.round((matchedKeywords.length / keywords.length) * 100);
    // Cap minimum score to 40 if they said at least something, else 0 if empty
    if (wordCount > 15 && accuracyScore < 45) {
      accuracyScore = 45 + Math.floor(Math.random() * 15);
    }
  } else {
    // Behavioral or general: evaluate based on word length / structure (STAR indicators)
    if (wordCount > 80) accuracyScore = 90;
    else if (wordCount > 40) accuracyScore = 75;
    else if (wordCount > 15) accuracyScore = 60;
    else accuracyScore = 30;
  }
  if (wordCount === 0) accuracyScore = 0;

  // Communication Clarity Score
  // Penalty for excessive fillers and bad pacing
  let clarityScore = 90;
  if (wordCount > 0) {
    const fillerRatio = fillerCount / wordCount;
    if (fillerRatio > 0.15) clarityScore -= 30;
    else if (fillerRatio > 0.08) clarityScore -= 15;
    else if (fillerRatio > 0.03) clarityScore -= 5;
    
    // Pace penalty: standard speaking rate is 120-160 WPM
    if (wordsPerMinute < 80) clarityScore -= 15; // too slow
    else if (wordsPerMinute > 190) clarityScore -= 10; // too fast
  } else {
    clarityScore = 0;
  }
  clarityScore = Math.max(0, clarityScore);

  // Confidence Score
  // High confidence means low filler word ratio and fluid pace
  let confidenceScore = 95;
  if (wordCount > 0) {
    const fillerRatio = fillerCount / wordCount;
    confidenceScore -= (fillerRatio * 200); // strong penalty for filler words
    
    if (wordsPerMinute < 90) confidenceScore -= 10;
    // Length penalty (too short means unconfident/under-prepared)
    if (wordCount < 15) confidenceScore -= 35;
    else if (wordCount < 40) confidenceScore -= 15;
  } else {
    confidenceScore = 0;
  }
  confidenceScore = Math.round(Math.max(0, Math.min(100, confidenceScore)));

  // Overall Score
  const overallScore = wordCount === 0 ? 0 : Math.round((accuracyScore * 0.4) + (clarityScore * 0.3) + (confidenceScore * 0.3));

  // 5. Generate Strengths & Improvements
  let strengths = [];
  let improvements = [];

  if (wordCount === 0) {
    strengths.push("No response provided.");
    improvements.push("Please try to speak or type an answer to practice.");
  } else {
    // Strengths
    if (accuracyScore > 75) {
      strengths.push("Strong technical understanding: you mentioned key concepts like " + matchedKeywords.slice(0, 3).join(", ") + ".");
    } else if (matchedKeywords.length > 0) {
      strengths.push("Good attempt to reference relevant terms (e.g., " + matchedKeywords.slice(0, 2).join(", ") + ").");
    } else {
      strengths.push("Maintained continuous speech/text structure during response.");
    }

    if (confidenceScore > 80) {
      strengths.push("Excellent vocal confidence and steady flow with minimal hesitation.");
    }
    if (wordsPerMinute >= 110 && wordsPerMinute <= 170) {
      strengths.push(`Optimal speech pace (${wordsPerMinute} words per minute), which makes the answer easy to follow.`);
    }

    // Improvements
    if (wordCount < 30) {
      improvements.push("Your answer was brief. Try explaining the 'why' and 'how' behind your points in more depth.");
    }
    if (fillerCount > 3) {
      improvements.push(`Reduce filler words (you used '${fillers.find(f => cleanResponse.includes(f)) || "fillers"}' multiple times). Try pausing silently instead of using fillers.`);
    }
    if (accuracyScore < 70 && keywords.length > 0) {
      const missing = keywords.filter(k => !matchedKeywords.includes(k));
      improvements.push("Incorporate more industry keywords such as: " + missing.slice(0, 3).join(", ") + ".");
    }
    if (wordsPerMinute < 90 && wordCount > 0) {
      improvements.push(`Your pacing (${wordsPerMinute} WPM) is slow. Aim for a target speed of 120-150 WPM to sound more conversational.`);
    } else if (wordsPerMinute > 180) {
      improvements.push(`Your pace (${wordsPerMinute} WPM) is rapid. Slow down slightly to let the interviewer absorb critical details.`);
    }
  }

  return {
    overallScore,
    accuracyScore,
    clarityScore,
    confidenceScore,
    wordsPerMinute,
    fillerCount,
    wordCount,
    strengths,
    improvements,
    modelAnswer: questionObj.modelAnswer
  };
}

// Export modules if running under Node, otherwise attach to window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { QUESTION_BANK, evaluateResponseLocally };
} else {
  window.QUESTION_BANK = QUESTION_BANK;
  window.evaluateResponseLocally = evaluateResponseLocally;
}
