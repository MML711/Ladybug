// Fills the database with demo data: people in every role, projects with
// teams, and tickets with assignees and comments. Used for screenshots and
// the live demo.
//
// Usage, from the API folder:
//   npm run db:seed               add the demo data (or reset it)
//   npm run db:seed -- --remove   remove it
//
// Safe to run more than once: it first removes the previous demo data (the
// demo accounts, everything they created, and the demo projects), then adds
// it again. Nothing else in the database is touched.
//
// Every demo account uses the password below. The emails use example.com,
// a domain reserved for examples, so they can never belong to a real person.

import bcrypt from "bcryptjs";
// The API's own connection: PG_* settings locally, DATABASE_URL in production.
import pool from "../connect.js";

const DEMO_PASSWORD = "ladybug-demo";

// The first three are the accounts to sign in with, one per role.
// Phone numbers are in the US and Canadian 555-0100 to 555-0199 range, which
// is set aside for fiction: valid numbers, but nobody's real one.
const USERS = {
  maya: { first: "Maya", last: "Chen", email: "admin@example.com", role: "admin", phone: "+14155550101" },
  daniel: { first: "Daniel", last: "Okafor", email: "manager@example.com", role: "project manager", phone: "+12125550102" },
  sofia: { first: "Sofia", last: "Rossi", email: "developer@example.com", role: "developer", phone: "+14165550103" },
  amara: { first: "Amara", last: "Mensah", email: "amara.mensah@example.com", role: "project manager", phone: "+13125550104" },
  liam: { first: "Liam", last: "Novak", email: "liam.novak@example.com", role: "developer", phone: "+16045550105" },
  priya: { first: "Priya", last: "Patel", email: "priya.patel@example.com", role: "developer", phone: "+16175550106" },
  jonas: { first: "Jonas", last: "Weber", email: "jonas.weber@example.com", role: "developer", phone: "+12065550107" },
};

const PROJECTS = {
  store: {
    name: "Storefront website",
    description: "The online shop: product pages, cart and checkout.",
    team: ["maya", "daniel", "sofia", "liam", "priya"],
  },
  app: {
    name: "Mobile app",
    description: "iOS and Android app for order tracking and notifications.",
    team: ["amara", "jonas", "sofia", "priya"],
  },
  support: {
    name: "Support dashboard",
    description: "Internal tool for the support team: order lookup, refunds and reports.",
    team: ["daniel", "liam", "jonas"],
  },
  payments: {
    name: "Payments API",
    description: "The service that takes card payments and issues refunds for every channel.",
    team: ["maya", "amara", "priya", "liam"],
  },
};

// daysAgo: when the ticket was opened. Each comment: [author, text, hours after the ticket was opened].
const TICKETS = [
  {
    project: "store", author: "sofia", daysAgo: 3, type: "bug", priority: "immediate", status: "in progress", hours: 6,
    title: "Checkout button does nothing on Safari 17",
    description: "On Safari 17 (macOS and iOS), clicking \"Place order\" on the last checkout step doesn't submit the order. There's no message on the page; the console shows a TypeError in checkout.js. Chrome and Firefox work.",
    assignees: ["sofia", "liam"],
    comments: [
      ["liam", "Reproduced on iOS 17.4. The address validator uses syntax our build doesn't convert for older Safari versions.", 3],
      ["sofia", "Good find. I'll update the browser targets and add a test for the validator.", 5],
      ["daniel", "Thanks both. This is blocking orders, so please release the fix as soon as it's reviewed.", 6],
    ],
  },
  {
    project: "store", author: "daniel", daysAgo: 20, type: "feature request", priority: "medium", status: "open", hours: 16,
    title: "Add product reviews to product pages",
    description: "Customers should be able to rate a product from 1 to 5 stars and leave a short review. Show the average rating next to the price.",
    assignees: ["priya"],
    comments: [
      ["priya", "Should reviews be approved before they appear?", 26],
      ["daniel", "Yes, at first. Support will approve them from the support dashboard.", 29],
    ],
  },
  {
    project: "store", author: "maya", daysAgo: 12, type: "issue", priority: "high", status: "open", hours: 5,
    title: "Product images load slowly on phones",
    description: "Product pages download the full-size images (2 to 4 MB each), even on phones. Serve resized images with srcset.",
    assignees: ["liam"],
  },
  {
    project: "store", author: "priya", daysAgo: 30, type: "bug", priority: "high", status: "resolved", hours: 3,
    title: "Expired discount codes are accepted",
    description: "Expired codes are accepted at checkout, and the discount is only removed when the payment is taken, so customers are charged more than the total they saw.",
    assignees: ["priya"],
    comments: [["sofia", "Checked on staging: expired codes are now refused with a clear message.", 30]],
  },
  {
    project: "store", author: "sofia", daysAgo: 1, type: "other", priority: "low", status: "new", hours: 0.5,
    title: "Footer links point to the old blog",
    description: "The Blog and Careers links in the footer still go to the old domain.",
  },
  {
    project: "store", author: "daniel", daysAgo: 8, type: "bug", priority: "medium", status: "additional info required", hours: 4,
    title: "Cart is emptied after signing in",
    description: "Items added before signing in disappear afterwards. The guest cart should be merged into the account's cart.",
    assignees: ["liam"],
    comments: [["liam", "I can't reproduce this with a new account. Does it happen with every account, or only ones that already had items in their cart?", 20]],
  },
  {
    project: "store", author: "sofia", daysAgo: 3, type: "feature request", priority: "low", status: "new", hours: 1,
    title: "\"Back to top\" button on long category pages",
    description: "Category pages with hundreds of products need a quick way back to the filters.",
  },
  {
    project: "store", author: "daniel", daysAgo: 2, type: "other", priority: "low", status: "in progress", hours: 2,
    title: "Write the release notes for version 2.4",
    description: "Summarise the checkout and search changes for the blog and the app stores.",
  },
  {
    project: "store", author: "maya", daysAgo: 27, type: "issue", priority: "medium", status: "resolved", hours: 1,
    title: "Cookie banner covers the checkout button on small phones",
    description: "On phones narrower than 375px, the cookie banner covers the button to place the order.",
    assignees: ["sofia"],
  },
  {
    project: "app", author: "jonas", daysAgo: 2, type: "error", priority: "immediate", status: "in progress", hours: 4,
    title: "App crashes when opening a notification while signed out",
    description: "Tapping an order notification after signing out crashes the app on Android 14.",
    assignees: ["jonas"],
    comments: [
      ["amara", "Crash reports show about 40 crashes a day since Monday's release.", 2],
      ["jonas", "The notification handler assumes someone is signed in. I'm adding a check that opens the sign-in screen first.", 4],
    ],
  },
  {
    project: "app", author: "amara", daysAgo: 15, type: "feature request", priority: "low", status: "new", hours: 24,
    title: "Dark mode",
    description: "Follow the phone's light or dark setting.",
  },
  {
    project: "app", author: "sofia", daysAgo: 6, type: "bug", priority: "medium", status: "open", hours: 3,
    title: "Order status doesn't refresh",
    description: "The order screen keeps showing the status from when it was opened. Pulling down doesn't refresh it.",
    assignees: ["jonas", "sofia"],
  },
  {
    project: "app", author: "priya", daysAgo: 25, type: "issue", priority: "medium", status: "resolved", hours: 2,
    title: "Notification permission is asked on first launch",
    description: "We ask for permission to send notifications before the user has done anything. Ask after their first order instead, when it's clear why.",
    assignees: ["priya"],
  },
  {
    project: "app", author: "jonas", daysAgo: 4, type: "other", priority: "high", status: "open", hours: 1,
    title: "Update the App Store privacy labels",
    description: "The privacy labels need updating for the new analytics library before the next release.",
    assignees: ["jonas"],
  },
  {
    project: "app", author: "sofia", daysAgo: 21, type: "bug", priority: "medium", status: "resolved", hours: 2,
    title: "Keyboard covers the password field",
    description: "On small phones the keyboard covers the password field on the sign-in screen.",
    assignees: ["sofia"],
    comments: [["sofia", "Fixed: the form scrolls up when the keyboard opens. Tested on small Android phones and the iPhone SE.", 22]],
  },
  {
    project: "support", author: "daniel", daysAgo: 10, type: "feature request", priority: "high", status: "in progress", hours: 8,
    title: "Search orders by email",
    description: "Support can only search orders by order number. Add search by the customer's email.",
    assignees: ["liam"],
    comments: [["liam", "Search works. I'm adding pages, because some customers have hundreds of orders.", 50]],
  },
  {
    project: "support", author: "liam", daysAgo: 14, type: "bug", priority: "high", status: "additional info required", hours: 6,
    title: "Refund report totals don't match the payment provider",
    description: "The monthly refund report is a few euros off compared with the payment provider's report. Probably refunds in other currencies.",
    assignees: ["liam", "jonas"],
    comments: [
      ["jonas", "Can finance send us the provider's report for last month? Then we can compare it line by line.", 4],
      ["daniel", "I've asked them. We should have it by Friday.", 7],
    ],
  },
  {
    project: "support", author: "jonas", daysAgo: 5, type: "issue", priority: "medium", status: "new", hours: 3,
    title: "Session expires while writing a long reply",
    description: "Support agents lose their draft reply when their session expires.",
  },
  {
    project: "support", author: "daniel", daysAgo: 35, type: "feature request", priority: "low", status: "resolved", hours: 4,
    title: "Export the customer list to CSV",
    description: "Finance needs the customer list as a spreadsheet once a month.",
    assignees: ["jonas"],
  },
  {
    project: "payments", author: "amara", daysAgo: 9, type: "feature request", priority: "high", status: "open", hours: 10,
    title: "Retry failed webhook deliveries",
    description: "If our server is down when the provider sends a webhook, the payment stays \"pending\" for ever. Retry with increasing delays, and alert us after 5 failures.",
    assignees: ["priya"],
  },
  {
    project: "payments", author: "priya", daysAgo: 18, type: "error", priority: "immediate", status: "resolved", hours: 2,
    title: "Partial refunds return a server error",
    description: "A refund for less than the full payment returns 500. The amount is compared as text instead of as a number.",
    assignees: ["priya"],
    comments: [
      ["priya", "Fixed: amounts are whole numbers of cents now. Added tests for full and partial refunds.", 5],
      ["amara", "Thanks! Released this morning.", 20],
    ],
  },
  {
    project: "payments", author: "maya", daysAgo: 7, type: "issue", priority: "high", status: "in progress", hours: 3,
    title: "Request logs include the whole payment request",
    description: "Make sure card details are removed from payment requests before they are written to the logs.",
    assignees: ["liam"],
  },
  {
    project: "payments", author: "maya", daysAgo: 2, type: "other", priority: "low", status: "new", hours: 1,
    title: "Rotate the staging API keys",
    description: "The staging keys haven't been changed in a year. Rotate them and update the deployment settings.",
  },
  {
    project: "payments", author: "maya", daysAgo: 11, type: "bug", priority: "high", status: "open", hours: 5,
    title: "A double click can charge a customer twice",
    description: "Clicking \"Pay\" twice quickly can create two charges. Send an idempotency key with every payment request.",
    assignees: ["priya", "liam"],
    comments: [["liam", "The provider supports idempotency keys on every request. I'll create one per checkout attempt.", 6]],
  },
];

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

async function removeOldDemoData(client) {
  const emails = Object.values(USERS).map((u) => u.email);
  const names = Object.values(PROJECTS).map((p) => p.name);
  const { rows } = await client.query("SELECT id FROM users WHERE email = ANY($1)", [emails]);
  const ids = rows.map((r) => r.id);

  // Projects take their tickets, comments and teams with them.
  await client.query("DELETE FROM projects WHERE name = ANY($1)", [names]);
  // Anything the demo accounts created in other projects.
  await client.query("DELETE FROM comments WHERE author_id = ANY($1)", [ids]);
  await client.query("DELETE FROM tickets WHERE author_id = ANY($1)", [ids]);
  await client.query("DELETE FROM users WHERE id = ANY($1)", [ids]);
}

async function addDemoData(client) {
  const now = Date.now();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const userId = {};
  for (const [key, u] of Object.entries(USERS)) {
    const { rows } = await client.query(
      `INSERT INTO users (first_name, last_name, phone, email, password_hash, user_authority, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [u.first, u.last, u.phone, u.email, passwordHash, u.role, new Date(now - 60 * DAY)]
    );
    userId[key] = rows[0].id;
  }

  const projectId = {};
  for (const [key, p] of Object.entries(PROJECTS)) {
    const { rows } = await client.query(
      "INSERT INTO projects (name, description, created_at) VALUES ($1, $2, $3) RETURNING id",
      [p.name, p.description, new Date(now - 45 * DAY)]
    );
    projectId[key] = rows[0].id;
    for (const member of p.team) {
      await client.query("INSERT INTO user_projects (project_id, user_id) VALUES ($1, $2)", [rows[0].id, userId[member]]);
    }
  }

  let comments = 0;
  for (const [i, t] of TICKETS.entries()) {
    // Spread the times of day a little, so tickets opened on the same day differ.
    const openedAt = now - t.daysAgo * DAY - ((i * 97) % 600) * 60 * 1000;
    const { rows } = await client.query(
      `INSERT INTO tickets (project_id, author_id, title, description, type, priority, status, time_estimate, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [projectId[t.project], userId[t.author], t.title, t.description, t.type, t.priority, t.status, t.hours, new Date(openedAt)]
    );
    const ticketId = rows[0].id;

    for (const dev of t.assignees ?? []) {
      await client.query("INSERT INTO dev_assignments (ticket_id, user_id) VALUES ($1, $2)", [ticketId, userId[dev]]);
    }
    for (const [author, text, hoursLater] of t.comments ?? []) {
      await client.query(
        "INSERT INTO comments (ticket_id, author_id, comment, created_at) VALUES ($1, $2, $3, $4)",
        [ticketId, userId[author], text, new Date(Math.min(openedAt + hoursLater * HOUR, now))]
      );
      comments++;
    }
  }

  return { users: Object.keys(USERS).length, projects: Object.keys(PROJECTS).length, tickets: TICKETS.length, comments };
}

async function main() {
  const required =
    process.env.NODE_ENV === "production"
      ? ["DATABASE_URL"]
      : ["PG_USER", "PG_PASSWORD", "PG_HOST", "PG_PORT", "PG_DATABASE"];
  const missing = required.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    console.error(
      `Missing ${missing.join(", ")} in API/.env. ` +
        "Copy .env.example to .env and fill in your PostgreSQL details."
    );
    process.exit(1);
  }

  let client;
  try {
    client = await pool.connect();
    // All or nothing: if anything fails, the database is left as it was.
    await client.query("BEGIN");
    await removeOldDemoData(client);

    if (process.argv.includes("--remove")) {
      await client.query("COMMIT");
      console.log("Removed the demo data.");
      return;
    }

    const added = await addDemoData(client);
    await client.query("COMMIT");

    console.log(
      `Added ${added.users} people, ${added.projects} projects, ` +
        `${added.tickets} tickets and ${added.comments} comments.`
    );
    console.log(`\nSign in with any of these (password: ${DEMO_PASSWORD}):`);
    for (const u of Object.values(USERS).slice(0, 3)) {
      console.log(`  ${u.role.padEnd(16)} ${u.email}`);
    }
  } catch (err) {
    await client?.query("ROLLBACK").catch(() => {});
    console.error(`Seeding failed: ${err.message}`);
    if (err.code === "42P01") {
      console.error("The tables don't exist yet. Run npm run db:setup first.");
    } else if (err.code === "28P01") {
      console.error("Check PG_USER and PG_PASSWORD in API/.env.");
    } else if (err.code === "ECONNREFUSED") {
      console.error("Couldn't reach the database. Is PostgreSQL running?");
    }
    process.exitCode = 1;
  } finally {
    client?.release();
    await pool.end();
  }
}

main();
