(() => {
// =====================================================================
//  CPEN330 course site — the only file you need to edit.
// =====================================================================

// 1. Paste your Firebase web config here (Firebase console → Project
//    settings → General → Your apps → Web app → "SDK setup and
//    configuration" → Config). While apiKey is empty, the site runs in
//    DEMO MODE: no login, progress kept in this browser only.
const FIREBASE = {
  apiKey: "AIzaSyAVKeoDr6Ls811TJu3cNpXXbhoFb8C7034",
  authDomain: "cpen330-hbku.firebaseapp.com",
  projectId: "cpen330-hbku",
  storageBucket: "cpen330-hbku.firebasestorage.app",
  messagingSenderId: "648820218135",
  appId: "1:648820218135:web:98c7e01ae4a32c7fe23f52"
};

// 2. Your instructor email(s). These accounts see the Dashboard.
//    Put the SAME addresses in firestore.rules (that file is what
//    actually protects the data).
const INSTRUCTORS = ["mbahameish@hbku.edu.qa"];

// 3. Which email addresses may sign in. Subdomains are allowed too
//    (e.g. student@mail.hbku.edu.qa matches "hbku.edu.qa").
const ALLOWED_DOMAIN = "hbku.edu.qa";

// 4. How students sign in.
//    "password": HBKU email + password, with a verification email.
//                Works on Firebase's free (Spark) plan. Recommended.
//    "link":     passwordless email link. The free plan allows only
//                5 link emails per day, so this needs the Blaze plan.
const LOGIN = "password";

// 5. Course text (shown in the header and on the home page).
const COURSE = {
  code: "CPEN330",
  name: "Data Structures",
  term: "Spring 2027",
  instructor: "Dr. Mariam Bahameish",
  university: "Hamad Bin Khalifa University"
};

// 6. The learning path on the home page, grouped into units.
//    A topic you have built (a file in js/topics/) whose title matches a
//    name below takes that place; names with no topic file yet show as
//    locked "opens later" stops. Built topics not listed here are added
//    in a final "More topics" unit.
const UNITS = [
  { name: "Getting started", blurb: "Set up Eclipse and Java, then check your object-oriented programming.",
    topics: ["Activity 1: Java warm-up", "Activity 2: OOP check"] },
  { name: "Linear structures", blurb: "Elements in a row: by index, by link, or from one end.",
    topics: ["Arrays and ArrayList", "Singly linked lists", "Doubly linked lists", "Stacks", "Queues"] },
  { name: "Trees", blurb: "Hierarchies, ordered search, and the heap behind priority queues.",
    topics: ["Trees and traversal", "Binary search trees", "Priority queues and heaps"] },
  { name: "Hashing and graphs", blurb: "Constant-time lookup, and structures for networks.",
    topics: ["Hash tables", "Graphs"] }
];

window.CFG = { FIREBASE, INSTRUCTORS, ALLOWED_DOMAIN, LOGIN, COURSE, UNITS };
})();
