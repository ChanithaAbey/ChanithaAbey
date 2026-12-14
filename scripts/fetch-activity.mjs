// Fetches everything live on the profile into data/activity.json:
//   - the contribution calendar (the ledger, the streak, this year's total),
//   - public repositories and the stars on them,
//   - pull requests merged into other people's repositories,
//   - language, stars and forks of each featured project.
//   GITHUB_TOKEN=... node scripts/fetch-activity.mjs
// In the Action the built-in GITHUB_TOKEN is enough (see BUILDING.md).
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/text.mjs";

const content = JSON.parse(fs.readFileSync(path.join(ROOT, "content.json"), "utf8"));
const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
if (!token) {
  console.log("No GITHUB_TOKEN: keeping data/activity.json as it is.");
  process.exit(0);
}

const login = content.login;
const repos = content.work.items.map((p) => p.repo).filter(Boolean);
const alias = (i) => `r${i}`;
const repoFields = repos
  .map((full, i) => {
    const [owner, name] = full.split("/");
    return `${alias(i)}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { primaryLanguage { name } stargazerCount forkCount }`;
  })
  .join("\n");

const query = `query($login: String!, $merged: String!) {
  user(login: $login) {
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER) {
      totalCount
      nodes { stargazerCount isFork }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
  merged: search(type: ISSUE, query: $merged, first: 1) { issueCount }
  ${repoFields}
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-readme" },
  body: JSON.stringify({
    query,
    variables: { login, merged: `author:${login} is:pr is:merged -user:${login}` },
  }),
});
const json = await res.json();
// A repository the token cannot see (private, renamed, deleted) is not fatal:
// its card keeps the figures it had. Any other error is.
const errors = json.errors ?? [];
const repoMissing = (e) => e.type === "NOT_FOUND" && /^r\d+$/.test(e.path?.[0] ?? "");
for (const e of errors.filter(repoMissing)) console.warn(`Skipping ${repos[Number(e.path[0].slice(1))]}: ${e.message}`);
if (!res.ok || !json.data?.user || errors.some((e) => !repoMissing(e))) {
  console.error(JSON.stringify(json.errors ?? json, null, 2));
  process.exit(1);
}
const previous = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, "data/activity.json"), "utf8")).repos ?? {};
  } catch {
    return {};
  }
})();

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

// This calendar year, from 1 January. The calendar always reaches back that far.
const year = days[days.length - 1].date.slice(0, 4);
const thisYear = days.filter((d) => d.date.startsWith(year)).reduce((s, d) => s + d.contributionCount, 0);

const activity = {
  total: cal.totalContributions,
  year: Number(year),
  thisYear,
  streak,
  publicRepos: user.repositories.totalCount,
  stars: user.repositories.nodes.filter((r) => !r.isFork).reduce((s, r) => s + r.stargazerCount, 0),
  mergedPRs: json.data.merged.issueCount,
  weeks: cal.weeks.map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0)),
  repos: Object.fromEntries(
    repos.map((full, k) => {
      const r = json.data[alias(k)];
      return [full, r ? { language: r.primaryLanguage?.name ?? null, stars: r.stargazerCount, forks: r.forkCount } : previous[full] ?? null];
    }),
  ),
};
const file = path.join(ROOT, "data/activity.json");
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(activity, null, 1) + "\n");
console.log(
  `total ${activity.total}, ${year} ${thisYear}, streak ${streak}, repos ${activity.publicRepos}, stars ${activity.stars}, merged PRs ${activity.mergedPRs}`,
);
