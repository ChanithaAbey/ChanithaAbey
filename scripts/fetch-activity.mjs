// Fetches the contribution calendar and the public repository count from
// GitHub's GraphQL API into data/activity.json.
//   GITHUB_TOKEN=... node scripts/fetch-activity.mjs
// In the Action the built-in GITHUB_TOKEN is enough (see README, "The ledger").
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/text.mjs";

const content = JSON.parse(fs.readFileSync(path.join(ROOT, "content.json"), "utf8"));
const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
if (!token) {
  console.log("No GITHUB_TOKEN: keeping data/activity.json as it is.");
  process.exit(0);
}

const query = `query($login: String!) {
  user(login: $login) {
    repositories(privacy: PUBLIC, ownerAffiliations: OWNER) { totalCount }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-readme-ledger" },
  body: JSON.stringify({ query, variables: { login: content.login } }),
});
const json = await res.json();
if (!res.ok || json.errors) {
  console.error(JSON.stringify(json.errors ?? json, null, 2));
  process.exit(1);
}

const user = json.data.user;
const cal = user.contributionsCollection.contributionCalendar;
const days = cal.weeks.flatMap((w) => w.contributionDays);

// Current streak: consecutive days with a contribution, ending today, or
// yesterday if today has none yet.
let i = days.length - 1;
if (days[i]?.contributionCount === 0) i--;
let streak = 0;
while (i >= 0 && days[i].contributionCount > 0) {
  streak++;
  i--;
}

const activity = {
  total: cal.totalContributions,
  streak,
  publicRepos: user.repositories.totalCount,
  weeks: cal.weeks.map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0)),
};
const file = path.join(ROOT, "data/activity.json");
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(activity) + "\n");
console.log(`total ${activity.total}, streak ${activity.streak}, public repos ${activity.publicRepos}, ${activity.weeks.length} weeks`);
