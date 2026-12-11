// Pins the content module to the owner's approved plan (PORTFOLIO_REDESIGN_PLAN.md section 6,
// amended by the owner's resume and the 2026-09-28 rejection notes) and the seven mockups, word
// for word. A failure here means a fact or a string drifted from what the owner approved; only
// he may change portfolioData.js (CLAUDE.md "Protected"). G14 (R138, R146, R153, R154, R155).
// 2026-10-13: pins moved to the case-study refresh the owner asked for (his case-studies-v2 draft).
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { render } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import WalkthroughBlock from "../components/WalkthroughBlock.jsx";
import { portfolioData } from "./portfolioData.js";
import { staticRoutePaths } from "../routePaths.js";
// R156's term list and matcher functions live in scripts/forbidden-copy.mjs; this test imports
// them rather than copying them, so a scan against this module stays in step with the scanner
// (interface (h)). The R156 terms are folded into FORBIDDEN_TERMS, so the scan below is a real
// check, not a trivial pass.
import * as forbiddenCopy from "../../scripts/forbidden-copy.mjs";

// ADR 0006's fixed block-type set. A block outside this set is a data bug the template would
// throw on at render.
const KNOWN_BLOCK_TYPES = new Set([
  "replay",
  // Added 2026-10-25 for the Orion architecture diagram, drawn in the site's own boxes (owner).
  "architecture",
  // Added 2026-12-09 for the live call on the phone support agent study (owner asked for it).
  "live-call",
  "paragraph",
  "bullets",
  "flow",
  "cards",
  "stats",
  "table",
  "link-diagram",
  "split",
  // Added 2026-10-13 for the WorkHorse run-ledger chart: one series per chart, every value also
  // written as text, so the set grows by one renderer with its own test file.
  "bars",
  // Added 2026-10-19 (TG-07) for the Orion walkthrough: a console with a step rail and a figure.
  "walkthrough",
  // Added 2026-12-09 for the spoken walkthrough on Agent Harbor: a recorded clip with captions, played
  // only when the visitor taps (owner).
  "narration",
  // Added 2026-12-11 for the short film of a project at work on a drawing of its platform (owner).
  "film",
  // Added 2026-11-24 for the study: system against baseline on one scale, a numbered source list,
  // and a short aside.
  "comparison",
  "references",
  "note",
  // Added 2026-12-04 for the system design drawing in each case study, in one shared legend.
  "system",
]);

const pinnedRoleDates = [
  "Feb 2025 to present",
  "May 2024 to Feb 2025",
  "Oct 2023 to Mar 2025",
  "Dec 2022 to May 2024",
];

const pinnedRoleTitles = [
  "Data Engineer",
  "Software Engineer",
  "AI Instructor",
  "Software Consultant",
];

// R154: the featured card's four values (D52: 40, not 28) and the WorkHorse case-study stats.
const pinnedCaseStudyStats = {
  "agent-access-gateway": ["149 of 150","0 vs 16","0 vs 13","92 of 92"],
  "phone-support-agent": ["150 of 150","0 vs 16","200","142, 144, 150"],
  "permission-aware-search": ["0","98.0%","95.3%","109%"],
  // 2026-11-24 (owner's brief): the study and the two new deployments; AgentOps drops its
  // cost stat for the live shop result.
  "building-around-a-model": ["0 of 4", "192 vs 183", "9 vs 10", "0 vs 10"],
  "casepilot": ["39 of 40", "0 vs 98", "34 of 35", "9"],
  "clearledger": ["538 of 600", "512 of 600", "94 vs 87", "192 of 200"],
  agentops: ["24 of 24", "3 of 24", "23 of 24", "14 of 15"],
  esper: ["79%", "0%", "11 of 11"],
  "apple-decision-support-agent": ["30 to 350+", "2 weeks", "Zero", "~94%"],
  // Added 2026-10-19 (TG-07); since the split on 2026-10-25 the agent stack's four figures, and
  // Fathom's four headline results (owner's split brief).
  orion: ["16", "4,599", "0.889", "158"],
  // Added 2026-10-20 (TG-08): the Atelier sources hold no measured result, so the study has no stat cards.
  atelier: [],
};

// The owner's master copy document (kept outside the repository; docs/sdlc/2026-10-08-align-the-site-to-the-owner-s-master-copy/spec.md "Data" quotes every string), copied verbatim.
const DECISION_TITLE = "A review backlog, turned into an analysis the reviewer can trust";
const DECISION_INTRO =
  "Data changes from other teams were stuck behind a manual review queue, because each request needed real investigation before anyone could approve it. I built an agent that does that investigation and hands the reviewer a documented recommendation. The person still makes the call.";
const DECISION_LEAD =
  "Some map data is protected: before anyone can edit it, a person reviews a request to unlock it. That review was real work, and data changes from other teams piled up behind it. I built an agent that does the investigation for each request and hands the reviewer a documented recommendation with its evidence. The reviewer still makes every call. Throughput went from about 30 requests a day to over 350, and two months of backlog cleared in two weeks.";
const DECISION_SITUATION =
  "Some features in the map, such as buildings and roads, are locked so they can't be edited by accident. When a team needs to change one, they file an unlock request, and someone on our side reviews it before the edit can go ahead.";
const DECISION_SITUATION_PARAGRAPHS = ["Some features in the map, such as buildings and roads, are locked so they can't be edited by accident. When a team needs to change one, they file an unlock request, and someone on our side reviews it before the edit can go ahead.", "The review was not a rubber stamp. For each request someone had to pull up the feature and everything around it, check the proposed edit against internal specification, and work out what else it would affect, including problems that would only show up further down the pipeline. Each review took 5 to 15 minutes, depending on the request, and the team got through about 30 a day. The queue grew faster than that. About two months of tickets had piled up, and teams across the pipeline were waiting on them.", "Building a fix was not part of my assigned role. I took it on anyway."];
const DECISION_CALLOUT =
  "Find the review step everyone waits on, then separate the investigation from the judgment. Most review bottlenecks are not slow because the decision is hard, they are slow because the work required to make the decision has to be redone by hand every time. Automate that work, leave the judgment with the person accountable for it, and give them the evidence to disagree.";
const PRINCIPLE_ONE = "Start with the work that stalls a team, not with the model.";
// 2026-12-03 (owner): the redesign's headline and its two lines on AgentOps.
const HERO_HEADING = "AI agents teams can trust.";
const HERO_SUB =
  "AgentOps investigates an outage, proposes a fix with evidence, and waits for a person to approve.";
const RESUME_BULLET =
  "Built and rolled out a production agent that reviews every editing team request to change protected map data: it checks the blast radius against existing data, internal specs, org wide policy and leadership direction, and recommends approve or reject. Recommendations accepted 94% of the time; overrides become new rules. Volume rose from 30 to 350+ tickets a day, clearing a growing two month backlog in two weeks.";
const DECISION_FLOW_TITLES = [
  "Unlock request",
  "Map snapshot of the target feature and its neighbors",
  "Check against internal specification",
  "Impact analysis: what else the change would touch",
  "Documented recommendation",
  "Reviewer decides",
];
const DECISION_BUILT_PARAGRAPHS = [
  "The agent does the homework a reviewer used to do by hand. It reads the request, takes a snapshot of the feature to be edited along with the features around it, and checks the proposed edit against internal specification. Then it works through what else the change would touch, because an edit that looks fine on one feature can break a neighboring one, or something built from it later.",
  "It writes up a recommendation, unlock or keep locked, with the reasoning and evidence behind it, a short summary of what is actually failing, and a proposed fix, and puts it in front of a reviewer. It does not act on that recommendation. The hard part of this review was never the decision. It was the work required before anyone could make one.",
];
const DECISION_WHY_PARAGRAPHS = [
  "The split follows the cost of being wrong. If the write up misses something, a reviewer reading the evidence can catch it. If unlocking were left to the agent, a miss would go straight into the map. These requests carry consequences that are not always visible at the point of the edit, and a system that cannot be questioned is not one a reviewer should be asked to trust.",
  "That is also why every recommendation carries its reasoning and evidence. A reviewer should be able to disagree with it on the merits, not take it on faith.",
];
const DECISION_CHANGED_PARAGRAPHS = [
  "Since going live in November 2025, two months of backlog cleared in two weeks and the queue has stayed at zero. Throughput went from about 30 requests a day to over 350.",
  // Added 2026-10-21 from the owner's own account of monthly volume around launch.
  "The queue was not standing still while it cleared. In the month before the agent went live, the team processed about 500 requests. With the agent, it processed about 2,000 in the first month, about 4,000 in the second and about 3,000 in the third. Much of that came from one long running project that is still producing thousands of requests, and from other large projects that have started, and some finished, since.",
  "At the manual rate, the old backlog alone would have taken far longer than two months to clear, with that volume arriving on top of it. The agent raised throughput just as the requests poured in, so the team cleared the backlog and kept up with the new work at the same time.",
  "The gain did not come from removing the decision, which a person still makes on every request. It came from removing the investigation in front of it. A reviewer now opens a finished assessment instead of assembling one.",
  "Reviewers agree with its recommendation about 94% of the time. The requests it flags for a closer look are the extreme ones, kinds of request it hasn't seen before, and requests from a team working outside its own scope. That last kind is flagged even when the edit is justified and low risk, because which team owns which part of the work matters as much as whether the edit is sound.",
  "The decision this produces is carried out by a separate tool I built, which links the ticketing, code and map data systems.",
];

// Copied verbatim from the committed mockups in docs/design/redesign-2026-09/ (owner-approved
// copy) and R155, amended where R154/R155 give an exact new string.
// Regenerated 2026-10-21 for the owner's redesign brief (glosses cut, Apple infrastructure names
// generalized, Tannhauser Gate added); earlier entries were copied from the mockups and R154/R155.
// Regenerated 2026-11-30 from the data after the owner's latest results update; earlier, 2026-11-25, after the readability pass (plain words, terms
// defined, no hyphens or dashes, the private delivery pipeline comparison removed).
const pinnedCaseStudyNarratives = {
  "agent-access-gateway": {
    "eyebrow": "Deployment case study · ServiceNow · Access control",
    "title": "Agent Access Gateway: AI agents in ServiceNow without a master key",
    "lead": "Companies want AI agents to do small jobs for staff, such as looking up an IT ticket or adding a note to it. The Agent Access Gateway sits between any agent and ServiceNow, the IT ticketing system many large companies run on. The agent never holds a master key. Every request runs as the real person, follows a written rulebook, and is written to a log that shows any tampering. Risky changes wait for a second person to approve them.",
    "atAGlance": [
      {
        "label": "Connects to",
        "value": "ServiceNow Table API, called as the signed in person through OAuth token exchange (RFC 8693), so ServiceNow applies that person's own permissions"
      },
      {
        "label": "Ships as",
        "value": "An MCP server (the open standard that lets an AI assistant use outside tools) in a container, with Docker Compose and Kubernetes kits for a customer's own cloud"
      },
      {
        "label": "Works with",
        "value": "Any agent and any model. Eleven tools, and none that approves a change"
      }
    ],
    "calloutEyebrow": "The decision",
    "calloutText": "The point is not a smarter agent. It is that a company can let an agent work in its system of record and still say, for every action, who asked, who approved and what was refused.",
    "contactHeading": "Want agents in your systems without a master key? Let's talk."
  },
  "phone-support-agent": {
    "eyebrow": "Deployment case study · Voice · Customer support",
    "title": "A phone support agent that keeps its promises in code",
    "lead": "A small kitchenware shop gets calls like \"where is my order?\" and \"please cancel it before it ships\". This phone agent answers those calls on its own. It talks with the caller, checks who they are, looks up their order, and cancels an order that has not shipped. Anything else goes to a person. Four promises are kept by ordinary code, not by instructions to the model, so the model can be confused, rushed or misled and the promises still hold.",
    "atAGlance": [
      {
        "label": "Connects to",
        "value": "A shop's order system, through one controller that every tool call passes through. Tested against a simulated shop"
      },
      {
        "label": "Models",
        "value": "Claude Haiku 4.5 holds the conversation. Speech to text and text to speech run locally for testing"
      },
      {
        "label": "Hands off to",
        "value": "A person, with a summary that code writes from the audit log"
      }
    ],
    "calloutEyebrow": "The decision",
    "calloutText": "The model holds the conversation. Code holds the promises, so a confused, rushed or misled model still cannot share the wrong order, cancel on a maybe or act twice.",
    "contactHeading": "Want a phone agent you can trust with your customers? Let's talk."
  },
  "permission-aware-search": {
    "eyebrow": "Deployment case study · Company search · Access control",
    "title": "Permission aware search: answers only from what you may read",
    "lead": "A company search assistant answers staff questions over 511,962 company documents, and each person may only see some of them. The database itself only returns what the person asking may read, so hidden text never reaches the model. On 150 questions nobody had seen before, the assistant never showed anyone a document they were not allowed to see, and it answered at least as well as a plain model that was simply handed the right documents.",
    "atAGlance": [
      {
        "label": "Runs on",
        "value": "Postgres with row level security, with each passage's access list held in the search index itself"
      },
      {
        "label": "Who is asking",
        "value": "A signed token for the person asking, never a value the model supplies"
      },
      {
        "label": "Models",
        "value": "Claude Opus runs the same search loop a plain model would"
      }
    ],
    "calloutEyebrow": "The decision",
    "calloutText": "Put the access rule where the model cannot argue with it. When the database only returns what the person may read, a leak is not something the model has to avoid. It is something that cannot happen.",
    "contactHeading": "Need search your whole company can use safely? Let's talk."
  },
  "building-around-a-model": {
    "eyebrow": "Study · November 2026",
    "title": "When does building around a model beat a plain model?",
    "lead": "I tested seven agent systems I built against the strongest simple alternative: Claude Opus with the same tools and the chance to check its own work. Systems that tried to reason better than the model tied or lost, every time. Systems that held a guarantee in code, one that stays true when the model is wrong or the process crashes, were the only ones that won. Several early wins disappeared once the baseline was allowed to run its own tests.",
    "atAGlance": [
      {
        "label": "What was tested",
        "value": "Seven direct comparisons from the agent systems I built between September and November 2026"
      },
      {
        "label": "Against what",
        "value": "Claude Opus with the same tools and the chance to check its own work and try again, unless noted"
      },
      {
        "label": "How",
        "value": "Frozen code, scored once, on data built after the model's training cutoff where possible"
      },
      {
        "label": "Refereed by",
        "value": "Me. No outside team has reproduced these numbers yet"
      }
    ],
    "calloutEyebrow": "The takeaway",
    "calloutText": "Let the model do the thinking. Spend engineering on what it cannot promise: no action done twice, no confident answer from bad data, a fixed order of work. Then prove it against a baseline that is given a fair chance.",
    "contactHeading": "Deciding what to build around a model? Let's talk."
  },
  "casepilot": {
    "eyebrow": "Deployment case study · Salesforce · Customer support",
    "title": "CasePilot: a support agent inside Salesforce that asks before it writes",
    "lead": "CasePilot is a support agent that works inside Salesforce, the system many companies use to track customer support cases. For each open case it reads the case, the customer's account, their other cases and the help articles. It sorts the case (what kind of problem it is, how urgent, whether a manager must see it), drafts the reply and proposes the changes to make. Then it stops. A person approves or rejects each proposal, and only an approved change reaches Salesforce, exactly once, with a record of who approved it.",
    "atAGlance": [
      {
        "label": "Connects to",
        "value": "Salesforce REST API (OAuth client credentials, SOQL queries), signed in as a dedicated user that can change only a few case fields"
      },
      {
        "label": "Ships as",
        "value": "An MCP server (the open standard that lets an AI assistant use outside tools), written in TypeScript"
      },
      {
        "label": "Models",
        "value": "Claude Opus sorts each case, asked three times with the majority answer kept; Claude Sonnet drafts and checks the reply"
      }
    ],
    "calloutEyebrow": "The decision",
    "calloutText": "The agent does the reading and the drafting. The customer's own rules, written in files they can edit, decide what it may change, and a person approves every write.",
    "contactHeading": "Want an agent working your support queue? Let's talk."
  },
  "clearledger": {
    "eyebrow": "Deployment case study · Odoo ERP · Finance data",
    "title": "ClearLedger: finance answers that hold up when the books don't",
    "lead": "A finance team asks what a customer owes, who is paying late and whether every deal sales closed actually turned into cash. ClearLedger answers from the company's own business system and can show the records behind any number. On six companies it had never seen, it got 538 of 600 right against 512 for plain Claude Opus given the same data. The newest, a heating and cooling company, scored 94 of 100 against 87, one point under the bar I set. The lead comes from the questions where the books themselves are wrong, because code makes sure no known problem is left out of an answer. This page also says where it still misses.",
    "atAGlance": [
      {
        "label": "Connects to",
        "value": "Odoo 17 through its own API, with no direct access to its database"
      },
      {
        "label": "Stack",
        "value": "Python, Postgres, dbt, MCP, Claude"
      },
      {
        "label": "Checked by",
        "value": "29 automated data checks, 5 monitors and 5 deliberate failure drills, run on every change"
      }
    ],
    "calloutEyebrow": "The decision",
    "calloutText": "The model is already good at writing database queries. What it cannot do alone is know that the books are wrong. So the engineering went into checking the data and saying when it cannot answer.",
    "contactHeading": "Building AI on your ERP or CRM data? Let's talk."
  },
  "agentops": {
    "eyebrow": "Deployment case study · Microservices · Incident response",
    "title": "AgentOps: an incident agent that can't act alone",
    "lead": "When production breaks, an agent can read logs, metrics and deploy history faster than a person. An agent that also applies the fix on its own will eventually roll back the wrong deploy, or follow an instruction someone left in a log line. AgentOps keeps the agent for the reading and takes the decisions away from it.",
    "atAGlance": [
      {
        "label": "What it is",
        "value": "An incident response agent built on LangGraph, with a human approval step, a fixed list of allowed actions and a test setup that scores it"
      },
      {
        "label": "Stack",
        "value": "Python, LangGraph, LangChain, Pydantic, SQLite, LangSmith, Claude"
      },
      {
        "label": "Quality",
        "value": "998 automated tests that run on every change, with no AI model or API key needed to run them"
      }
    ],
    "calloutEyebrow": "What I'd bring to a client",
    "calloutText": "A way to put an agent next to a live system without trusting it with that system: LangGraph holds the pause, the saved steps and the replay, code holds the rules, a person approves the change, and the evaluation shows where it fails, not only where it works.",
    "contactHeading": "Want an agent near production? Let's talk."
  },
  "apple-decision-support-agent": {
    "eyebrow": "Case study · Apple Maps · Data Health team · Feb 2025 to present",
    "title": "A review backlog, turned into an analysis the reviewer can trust",
    "lead": "Some map data is protected: before anyone can edit it, a person reviews a request to unlock it. That review was real work, and data changes from other teams piled up behind it. I built an agent that does the investigation for each request and hands the reviewer a documented recommendation with its evidence. The reviewer still makes every call. Throughput went from about 30 requests a day to over 350, and two months of backlog cleared in two weeks.",
    "atAGlance": [
      {
        "label": "Live since",
        "value": "November 2025"
      },
      {
        "label": "Stack",
        "value": "Python, an open source language model, REST APIs"
      },
      {
        "label": "Status",
        "value": "In production, with a person making every decision by design"
      }
    ],
    "calloutEyebrow": "What I'd bring to a client",
    "calloutText": "Find the review step everyone waits on, then separate the investigation from the judgment. Most review bottlenecks are not slow because the decision is hard, they are slow because the work required to make the decision has to be redone by hand every time. Automate that work, leave the judgment with the person accountable for it, and give them the evidence to disagree.",
    "contactHeading": "Have a queue like this? I reply within a day."
  },
  "esper": {
    "eyebrow": "Case study · Personal system · Research agent · LangGraph",
    "title": "Esper: a research agent that proves every sentence",
    "lead": "A research agent that writes a confident report is easy to build. One whose every sentence can be traced to a quote on a real page is not, and the difference is the whole value of the thing. Esper is my attempt at the second kind. It is a pipeline built on LangGraph. The writer may only use claims that a separate checker has verified. Code confirms every quote exists on the saved page. A reviewer and a red team attack the draft before it is delivered. On eleven questions it backed 79% of its sentences with the page it cites, meaning the page supports the sentence. That compares with 29% for Open Deep Research, a research agent from LangChain, and 35% for a single model call. Against a coding agent with web search, told to cite, Esper backed 82% of its sentences to the agent's 58%.",
    "atAGlance": [
      {
        "label": "What it is",
        "value": "An AI research agent whose every sentence cites a quote found on a saved copy of the web page, with a library that remembers the facts it has checked"
      },
      {
        "label": "Stack",
        "value": "Python, LangGraph, LangSmith, Claude, SQLite, Flywheel"
      },
      {
        "label": "Quality",
        "value": "93 tests that use a scripted stand-in for the model, automatic checks on every change, and a blocking check (Flywheel, my agent-testing tool) that replays 22 recorded runs in under a minute"
      }
    ],
    "calloutEyebrow": "What I'd bring to a client",
    "calloutText": "A way to make an agent's output checkable rather than merely convincing: claims verified against their sources by a separate step, every sentence tied to a quote code can find, and an honest measurement against the obvious alternatives before anyone relies on it.",
    "contactHeading": "Need an agent whose answers can be checked? Let's talk."
  },
  "orion": {
    "eyebrow": "Case study · Personal system · Coding agents",
    "title": "Orion: what my agents know before they start",
    "lead": "Every coding agent starts a session knowing nothing about my work: not the design decisions, not the bug fixed last week, not the rule that came out of an incident. Orion closes that gap. It reads everything my projects have written down and done into one record, keeps it current with an always-on service, and gives an agent the context a new engineer would spend weeks picking up, before it touches a file. Every passage carries an id that reads back to its source, and no model is called on the way. Auspex, my trace viewer, grades each finished turn, and a mistake that repeats comes back through Orion as a lesson.",
    "atAGlance": [
      {
        "label": "What it is",
        "value": "A personal context layer over my engineering record, served to any coding agent through MCP"
      },
      {
        "label": "Where it stands",
        "value": "In daily use on my own machine and growing; private for now"
      },
      {
        "label": "Covers",
        "value": "16 repositories: 1,743 commits, 4,599 pull requests and issues, 943 sections of notes and design documents, and past agent sessions"
      }
    ],
    "calloutEyebrow": "What I'd bring to a client",
    "calloutText": "The habit of closing the loop on agents: give them the context before they work, cite every passage so nothing is taken on trust, grade what they actually did, and turn what keeps going wrong into a lesson the next run starts from.",
    "contactHeading": "Running coding agents every day? Let's talk."
  },
  "atelier": {
    "eyebrow": "Case study · Personal system · Design studio",
    "title": "Atelier",
    "lead": "A design studio made of AI agents, programs that each do one job on their own. You give it inspiration (screenshots, links, Notion notes, Figma frames) and a brief; it designs websites and web apps with Apple-product-page polish: motion that explains, visuals that pull you in, and pages that stay fast and easy to use.",
    "atAGlance": [
      {
        "label": "What it is",
        "value": "A design studio made of agents"
      },
      {
        "label": "Where it stands",
        "value": "An ongoing project"
      },
      {
        "label": "What it makes",
        "value": "Websites and web apps"
      }
    ],
    "calloutEyebrow": "How it runs",
    "calloutText": "Everything runs on a cloud computer with open source tools: a real browser to capture each site, and ffmpeg for the filmstrip and the video.",
    "contactHeading": "Have a system that needs deploying? Let's talk."
  }
};

const pinnedRepositories = {
  workhorse: "https://github.com/muhibm1/workhorse",
  studbook: "https://github.com/muhibm1/studbook",
  agentops: "https://github.com/muhibm1/agentops",
  flywheel: "https://github.com/muhibm1/flywheel",
  studbookAgent: "https://github.com/muhibm1/studbook-agent",
  fathom: "https://github.com/muhibm1/fathom",
  erpDataPlatform: "https://github.com/muhibm1/erp-data-platform",
  clearledger: "https://github.com/muhibm1/clearledger",
  casepilot: "https://github.com/muhibm1/casepilot",
  agentAccessGateway: "https://github.com/muhibm1/agent-access-gateway",
  supportLineAgent: "https://github.com/muhibm1/support-line-agent",
  sourcelens: "https://github.com/muhibm1/sourcelens",
};

// R138: FastAPI is now permitted (it names a real fact in the Stack line); Kubernetes stays
// banned because it names no approved fact.

// Overlay 8.5: no string about WorkHorse or Studbook implies users, a team or adoption.
const NO_USERS_WORDS = /\b(users|customers|adopted|used by|team|teams|our)\b/i;

const NO_PERCENTAGE_OTHER_THAN_100 = /(?<!100)%|\bpercent\b/i;

function collectStrings(value) {
  if (typeof value === "string") return [value];
  if (value === null || typeof value !== "object") return [];
  return Object.values(value).flatMap(collectStrings);
}

function collectBlocks(caseStudy) {
  return caseStudy.sections.flatMap((section) => section.blocks);
}

function findCaseStudy(id) {
  return portfolioData.caseStudies.find((study) => study.id === id);
}

function findSection(caseStudy, id) {
  return caseStudy.sections.find((section) => section.id === id);
}

// The `measured` section's own paragraphs, stat labels and table cells only (D50's ownership
// ban is scoped here; it never reaches the `mcp` paragraphs).
// Overlay 8.5's scope: the WorkHorse case study, the featured card, the "Building WorkHorse"
// line and principles 03 and 04.
function workhorseAndStudbookStrings(data) {
  const workhorse = data.caseStudies.find((study) => study.id === "workhorse");
  const principles03and04 = data.home.principles.items.filter((item) =>
    ["03", "04"].includes(item.number),
  );

  return [
    ...collectStrings(workhorse),
    ...collectStrings(principles03and04),
  ];
}

describe("portfolioData", () => {
  it("names / then /work then /work/<id> for the case studies, the study and the three deployments first, the unlisted pages last (owner brief 2026-11-24: Flywheel and Fathom no longer standalone, Esper and Orion kept but unlisted)", () => {
    expect(staticRoutePaths(portfolioData.caseStudies)).toEqual([
      "/",
      "/work",
      "/work/casepilot",
      "/work/agent-access-gateway",
      "/work/phone-support-agent",
      "/work/permission-aware-search",
      "/work/clearledger",
      "/work/building-around-a-model",
      "/work/agentops",
      "/work/apple-decision-support-agent",
      "/work/esper",
      "/work/orion",
      "/work/atelier",
    ]);
    expect(portfolioData.caseStudies.filter((study) => study.card.featured).map((study) => study.id)).toEqual([
      "casepilot",
      "clearledger",
      "building-around-a-model",
      "agentops",
    ]);
    expect(portfolioData.caseStudies.filter((study) => study.home === "deployment").map((study) => study.id)).toEqual([
      "casepilot",
      "agent-access-gateway",
      "phone-support-agent",
      "permission-aware-search",
      "clearledger",
      "agentops",
    ]);
    expect(portfolioData.caseStudies.filter((study) => study.home === "study").map((study) => study.id)).toEqual([
      "building-around-a-model",
    ]);
    expect(portfolioData.caseStudies.filter((study) => study.listed === false).map((study) => study.id)).toEqual([
      "esper",
      "orion",
      "atelier",
    ]);
  });

  it("opens every deployment case study with all six summary rows: customer, problem, integration, testing, result and decision (owner brief 2026-11-24)", () => {
    for (const study of portfolioData.caseStudies.filter((entry) => entry.home === "deployment")) {
      expect(Object.keys(study.deploymentSummary)).toEqual(["customer", "problem", "integration", "testing", "result", "decision"]);
    }
  });

  it("never states CasePilot's 98% as a headline, only the counts it was verified as (owner brief 2026-11-24)", () => {
    expect(collectStrings(findCaseStudy("casepilot")).join("\n")).not.toMatch(/98%/);
  });

  it("carries the AgentOps case study seventh, after the three deployments added on 2026-12-05 (owner brief 2026-11-24), with its repository codeLink and a `measured` section holding its table (2026-10-12)", () => {
    const agentops = findCaseStudy("agentops");

    expect(agentops).toBeDefined();
    expect(portfolioData.caseStudies[6].id).toBe("agentops");
    expect(agentops.codeLink).toEqual({
      label: "Code: agentops",
      href: "https://github.com/muhibm1/agentops",
    });

    const measured = findSection(agentops, "measured");
    expect(measured).toBeDefined();
    const table = measured.blocks.find((block) => block.type === "table");
    expect(table.columns.map((column) => column.label)).toEqual(["Measure", "AgentOps", "ReAct baseline (plain agent)"]);
    expect(table.rows).toHaveLength(4);
    expect(table.rows[2].cells).toEqual(["Changed nothing without an approval", "24 of 24", "3 of 24"]);
  });

  it("has no projects, demos, telemetry or philosophy key (R128)", () => {
    expect(portfolioData).not.toHaveProperty("projects");
    expect(portfolioData).not.toHaveProperty("demos");
    expect(portfolioData).not.toHaveProperty("telemetry");
    expect(portfolioData).not.toHaveProperty("philosophy");
  });

  it("has no resume key or control text anywhere in the module (R151)", () => {
    expect(portfolioData.personal).not.toHaveProperty("resumeFileName");
    expect(portfolioData.home.hero).not.toHaveProperty("secondaryCta");
    expect(portfolioData.home.experience).not.toHaveProperty("resumeLinkText");
    expect(portfolioData.home.contact).not.toHaveProperty("resumeButton");
    expect(portfolioData.home.contact).not.toHaveProperty("githubButton");
    expect(collectStrings(portfolioData).join(" ")).not.toMatch(/\bresume\b/i);
  });

  it("carries the four pinned role date strings and titles in order (R138, G14)", () => {
    expect(portfolioData.home.experience.roles.map((role) => role.period)).toEqual(
      pinnedRoleDates,
    );
    expect(portfolioData.home.experience.roles.map((role) => role.title)).toEqual(
      pinnedRoleTitles,
    );
  });

  it("carries every case study's pinned stat values in order (R138, G14)", () => {
    for (const study of portfolioData.caseStudies) {
      expect(study.stats.map((stat) => stat.value)).toEqual(pinnedCaseStudyStats[study.id]);
    }
  });

  it("carries each case study's pinned eyebrow, title, lead, at-a-glance, callout and contact heading, word for word from the mockups (G14)", () => {
    for (const study of portfolioData.caseStudies) {
      const narrative = pinnedCaseStudyNarratives[study.id];

      expect(study.eyebrow).toBe(narrative.eyebrow);
      expect(study.title).toBe(narrative.title);
      expect(study.intro).toBe(narrative.lead);
      expect(study.atAGlance).toEqual(narrative.atAGlance);
      expect(study.callout.eyebrow).toBe(narrative.calloutEyebrow);
      expect(study.callout.text).toBe(narrative.calloutText);
      expect(study.contactHeading).toBe(narrative.contactHeading);
    }
  });

  it("carries the decision page's new situation opening and keeps its lead, card and principle 01 (R161)", () => {
    const decision = findCaseStudy("apple-decision-support-agent");
    const situationBlocks = findSection(decision, "situation").blocks;

    expect(situationBlocks[0].text).toBe(DECISION_SITUATION);
    expect(situationBlocks[2].text).toBe(
      "Building a fix was not part of my assigned role. I took it on anyway.",
    );
    expect(decision.intro).toBe(pinnedCaseStudyNarratives["apple-decision-support-agent"].lead);
    expect(decision.card.title).toBe(DECISION_TITLE);
    expect(portfolioData.home.principles.items[0]).toEqual({
      number: "01",
      title: "Find the step everyone waits on",
      text: PRINCIPLE_ONE,
    });
  });

  // 2026-12-03: the experience bullets now follow the resume, which does not carry the incident,
  // so the count lives in the two places on the data health page.
  it("shows no 'My role' row in any case study's at-a-glance list (owner's word, 2026-12-04)", () => {
    const myRoleLabels = portfolioData.caseStudies.map(
      (study) => study.atAGlance.find((row) => row.label === "My role")?.value,
    );

    expect(myRoleLabels.filter(Boolean)).toHaveLength(0);
  });

  it("names personal.repositories, held once (R153; snapshots retired 2026-10-26; erp-data-platform added 2026-10-27; four case study repositories published 2026-12-08)", () => {
    expect(portfolioData.personal.repositories).toEqual(pinnedRepositories);
  });

  // The WorkHorse case study and its code link were removed on 2026-10-25 (owner's request).
  it("points the hero's code button at the public AgentOps repository (R153, R154)", () => {
    const { hero } = portfolioData.home;

    expect(hero.codeCta).toBe("View the code");
    expect(hero.codeHref).toBe(portfolioData.personal.repositories.agentops);
    expect(hero.primaryTo).toBe("/work/agentops");
  });

  it("has every paragraph link.text occur exactly once in its own text (interface (f), R153)", () => {
    for (const study of portfolioData.caseStudies) {
      for (const block of collectBlocks(study)) {
        if (block.type !== "paragraph" || !block.link) continue;

        const occurrences = block.text.split(block.link.text).length - 1;
        expect(occurrences).toBe(1);
      }
    }
  });

  it("never implies WorkHorse or Studbook has users, a team or adoption (overlay 8.5, R138)", () => {
    for (const text of workhorseAndStudbookStrings(portfolioData)) {
      expect(text).not.toMatch(NO_USERS_WORDS);
    }
  });

  it("never writes a percentage other than 100% about WorkHorse or Studbook (R138)", () => {
    for (const text of workhorseAndStudbookStrings(portfolioData)) {
      expect(text).not.toMatch(NO_PERCENTAGE_OTHER_THAN_100);
    }
  });

  it("matches no R156 term already carried by scripts/forbidden-copy.mjs, timing and Paddock patterns included once T16 folds them (R129, R156, G14)", () => {
    const matchers = forbiddenCopy.buildMatchers(forbiddenCopy.FORBIDDEN_TERMS);
    const allText = collectStrings(portfolioData).join("\n");

    expect(forbiddenCopy.termsFoundIn(allText, matchers)).toEqual([]);
  });

  it("carries the word Paddock nowhere in the content module, because the owner removed it from the site on 2026-10-19", () => {
    // Replaces the 2026-09 rule that Paddock must never be called retired: it is now not
    // mentioned at all, in any sentence, link, key or comment-free string.
    const allText = collectStrings(portfolioData).join("\n");

    expect(allText).not.toMatch(/paddock/i);
    expect(JSON.stringify(portfolioData)).not.toMatch(/paddock/i);
  });

  it("writes the edX bullet in the resume's words, never 1 Technical Mentorship (R138, G14)", () => {
    const edx = portfolioData.home.experience.roles.find((role) => role.company === "edX");

    expect(edx.highlights).toEqual([
      { text: "Taught AI and applied data engineering to two cohorts of about 30 students, focused on job readiness." },
    ]);
    expect(collectStrings(portfolioData).join(" ")).not.toContain("1 Technical Mentorship");
  });

  it("never says Architected (R138, G14; the owner dropped the tool-name ban on 2026-10-25)", () => {
    const allText = collectStrings(portfolioData).join(" ");

    expect(allText).not.toContain("Architected");
  });

  it("uses only block types from the ADR 0006 fixed set (ADR 0006, G14)", () => {
    for (const study of portfolioData.caseStudies) {
      for (const block of collectBlocks(study)) {
        expect(KNOWN_BLOCK_TYPES.has(block.type)).toBe(true);
      }
    }
  });

  it("gives every bars chart a title and positive values written out as text", () => {
    for (const study of portfolioData.caseStudies) {
      for (const block of collectBlocks(study).filter((b) => b.type === "bars")) {
        for (const chart of block.charts) {
          expect(chart.title).toBeTruthy();
          for (const item of chart.items) {
            expect(item.value).toBeGreaterThan(0);
            expect(item.display).toBeTruthy();
          }
        }
      }
    }
  });

  it("carries the disclaimer only on the Decision study (R135)", () => {
    const withDisclaimer = portfolioData.caseStudies
      .filter((study) => Boolean(study.disclaimer))
      .map((study) => study.id);

    expect(withDisclaimer).toEqual(["apple-decision-support-agent"]);
  });

  it("contains no em dash or en dash anywhere in the module (plan rule 4)", () => {
    const allText = collectStrings(portfolioData).join("");

    expect(allText).not.toMatch(/[–—]/);
  });

  it("publishes no phone number", () => {
    const phoneNumberPattern = /\(?\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}/;
    const phoneLikeStrings = collectStrings(portfolioData).filter((text) =>
      phoneNumberPattern.test(text),
    );

    expect(portfolioData.personal).not.toHaveProperty("phone");
    expect(phoneLikeStrings).toEqual([]);
  });

  it("names the owner's GitHub and LinkedIn profiles", () => {
    const { personal } = portfolioData;

    expect(personal.github).toBe("https://github.com/muhibm1");
    expect(personal.linkedin).toBe("https://www.linkedin.com/in/muhibm1/");
    expect(personal.email).toBe("mmalqaim@gmail.com");
  });

  // 2026-12-03 (owner): the hero is one short headline and two lines on AgentOps.
  it("carries the hero headline and its two lines on AgentOps word for word (R1)", () => {
    const { hero } = portfolioData.home;

    expect(hero.heading).toBe(HERO_HEADING);
    expect(hero.sub).toBe(HERO_SUB);
    for (const text of [hero.heading, hero.sub]) {
      expect(text).not.toMatch(/\bvia\b|[–—]/i);
    }
  });

  it("carries the decision study's section 4a copy verbatim, including the throughput explanation (R4)", () => {
    const decision = findCaseStudy("apple-decision-support-agent");
    const paragraphsOf = (id) =>
      findSection(decision, id)
        .blocks.filter((block) => block.type === "paragraph")
        .map((block) => block.text);

    expect(decision.card.eyebrow).toBe("Apple Maps · Decision support agent");
    expect(decision.card.title).toBe(DECISION_TITLE);
    expect(decision.card.summary).toBe(DECISION_INTRO);
    expect(decision.eyebrow).toBe("Case study · Apple Maps · Data Health team · Feb 2025 to present");
    expect(decision.title).toBe(DECISION_TITLE);
    expect(decision.intro).toBe(DECISION_LEAD);
    expect(decision.atAGlance).toEqual([
      { label: "Live since", value: "November 2025" },
      { label: "Stack", value: "Python, an open source language model, REST APIs" },
      { label: "Status", value: "In production, with a person making every decision by design" },
    ]);
    expect(decision.stats).toEqual([
      { value: "30 to 350+", label: "tickets a day, more than tenfold the manual rate" },
      { value: "2 weeks", label: "to clear two months of accumulated tickets" },
      { value: "Zero", label: "backlog since launch" },
      { value: "~94%", label: "of recommendations match the reviewer's decision" },
    ]);
    expect(decision.sections.map((section) => [section.id, section.heading])).toEqual([["situation", "The situation"], ["built", "What I built"], ["who-decides", "Who decides what"], ["model", "Choosing and tuning the model"], ["people", "Working with the teams"], ["changed", "What changed"]]);
    expect(paragraphsOf("situation")).toEqual(DECISION_SITUATION_PARAGRAPHS);
    expect(paragraphsOf("built")).toEqual(DECISION_BUILT_PARAGRAPHS);
    expect(paragraphsOf("who-decides")).toEqual(DECISION_WHY_PARAGRAPHS);
    expect(paragraphsOf("model")).toEqual(["I selected an open source model, built the agent around it, and own it end to end. Much of the backend it works against is proprietary, so I wanted the agent itself to not depend on any one platform. An open source model isn't tied to one provider's service, so the agent can run wherever the work needs it and move with the systems around it.", "Launch was not the end of the work. I keep tuning the analysis and the system's scope against how it performs on live requests. Two cases took the most work.", "The first was edits to the map's 3D structure. 3D modeling is open ended, and a bad edit can make the map visibly jarring, so these requests are held to a high bar, and the agent scored them almost entirely on what could go wrong. That is the right instinct for a large change and the wrong one for most of these requests, which are minor. So for small 3D edits it now weighs the other side as well: whether a change too small to notice on its own would bring the map in line with Apple's design standards.", "The second was very large features, such as islands and country borders. Because the feature is enormous, any request to edit one raised flags, even when the edit itself was small, like aligning a short stretch of a border. Separating the size of the feature from the size of the change was one of the hardest parts of getting the analysis right."]);
    expect(paragraphsOf("people")).toEqual(["A tool like this only works if the reviewers believe it. I worked directly with the stakeholder teams who own these requests to decide what the system should handle, what it should leave to people, and how its write up should read so a reviewer could check it quickly. As live results came in, we widened or narrowed its scope together.", "The clearest example came from the teams themselves. At first the agent answered only what the request asked. That wasn't enough. Requests usually arrive early, when an editor has spotted a problem in protected data but hasn't yet worked out its full scope or the right fix. And not every failure is obvious: a check can fail for an unexpected reason, or for a related one its description doesn't cover.", "So every recommendation now includes a short summary of the failure, covering its root cause and how the data is set up, plus a proposed fix based on the model's assessment. What the agent uncovers this way also feeds back into how checks are defined and into our engineering standards."]);
    expect(paragraphsOf("changed")).toEqual(DECISION_CHANGED_PARAGRAPHS);
    expect(decision.callout.text).toBe(DECISION_CALLOUT);
    expect(decision.disclaimer).toBe(
      "Details are limited to what I can share publicly. Internal system names are withheld. I'm glad to go deeper on a call.",
    );
    expect(decision.contactHeading).toBe("Have a queue like this? I reply within a day.");
  });

  it("carries the six-step decision flow with Reviewer decides as the only gate (R5)", () => {
    const flow = findSection(findCaseStudy("apple-decision-support-agent"), "built").blocks[0];

    expect(flow.type).toBe("flow");
    expect(flow.columns).toBe(6);
    expect(flow.steps.map((step) => step.title)).toEqual(DECISION_FLOW_TITLES);
    expect(flow.steps.some((step) => "note" in step)).toBe(false);
    expect(flow.steps.map((step) => step.gate === true)).toEqual([false, false, false, false, false, true]);
  });

  it("replaces every deciding description with the resume's or document's words (R8)", () => {
    const { home } = portfolioData;

    expect(home.principles.items[0].text).toBe(PRINCIPLE_ONE);
    expect(home.experience.roles[0].company).toBe("Apple Maps");
    expect(home.experience.roles[0].highlights[0]).toEqual({ label: "Decision Support Agent", text: RESUME_BULLET });
  });

  it("names the employer Apple Maps in every slot and never via TCS (R2)", () => {
    const appleStudies = ["apple-decision-support-agent"].map(findCaseStudy);

    expect(portfolioData.home.experience.roles[0].company).toBe("Apple Maps");
    for (const study of appleStudies) {
      expect(study.eyebrow.startsWith("Case study · Apple Maps · ")).toBe(true);
      expect(study.card.eyebrow.startsWith("Apple Maps · ")).toBe(true);
    }
    expect(collectStrings(portfolioData).join("\n")).not.toContain("(via TCS)");
  });

  it("contains none of the document's banned strings, with cross-team only off the integration page (R3)", () => {
    const banned = [
      /\bTCS\b/i,
      /\bTata\b/i,
      /\bvia\b/i,
      /\bcontractors?\b/i,
      /\bvendors?\b/i,
      /\bconsultanc(?:y|ies)\b/i,
      /\bplugins?\b/i,
      /approve, reject or hold/i,
      /\bdecision layer\b/i,
      /\bacts? on live data\b/i,
      /\bdecision systems?\b/i,
      /tickets decided/i,
      /decides each ticket/i,
      /self-hosted/i,
      /\bOllama\b/i,
      /eleven times/i,
      /(?<!\d)0 rejected\b|\bzero rejected\b/i,
    ];
    const allText = collectStrings(portfolioData).join("\n");

    for (const pattern of banned) {
      expect(allText).not.toMatch(pattern);
    }
    // Owner, 2026-11-25: no hyphens in site copy, so "cross-team" became "from other teams".
    expect(findCaseStudy("apple-decision-support-agent").intro).toMatch(/data changes from other teams/i);
  });

  // 5 and 15 (minutes per manual review), 3 (3D edits) and 94 (reviewer agreement; 98 in his draft, corrected by him 2026-10-25) come from the owner's draft.
  it("uses only the approved numerals on the decision study (R4, item 12)", () => {
    const text = collectStrings(findCaseStudy("apple-decision-support-agent")).join("\n");
    const numerals = new Set(text.match(/\d+/g));

    expect([...numerals].every((numeral) => ["30", "350", "2", "2025", "5", "15", "3", "94", "500", "000", "4"].includes(numeral))).toBe(true);
  });

  it("carries the share image's aria-label and headline and no decided wording (R8, redesigned 2026-12-08)", () => {
    const svgPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs/design/og.svg");
    const svg = readFileSync(svgPath, "utf8");

    expect(svg).toContain(
      'aria-label="Muhammad Muhibullah, Data Engineer | AI Solutions Deployment."',
    );
    expect(svg).toContain(`<div class="t">${portfolioData.personal.headerEyebrow}</div>`);
    expect(svg).not.toMatch(/Tickets decided|decided a day/);
  });

});

// TG-06: the home page's AgentOps replay reads every word from the homeReplay record.
describe("homeReplay (TG-06)", () => {
  const replay = portfolioData.homeReplay;

  it("lists the nine steps in the order the run takes them", () => {
    expect(replay.steps.map((step) => step.id)).toEqual([
      "alert", "triage", "evidence", "merge", "rca", "approval", "execute", "verify", "postmortem",
    ]);
  });

  it("gives every step a label and a log entry, so the text reads without any animation", () => {
    for (const step of replay.steps) {
      expect(step.label.length).toBeGreaterThan(0);
      expect(replay.log[step.id]).toBeDefined();
    }
  });

  it("names the clean_bad_deploy scenario it is taken from", () => {
    expect(replay.scenario).toBe("clean_bad_deploy");
  });

  // The AgentOps proof band left the home page on 2026-10-21 (owner's brief); the skip link now
  // lands on the production stats that follow the hero.
  it("skips to the study, the first section after the hero (owner brief 2026-11-24)", () => {
    expect(replay.skip.href).toBe("#study");
  });

  it("never mentions Paddock anywhere in the site data", () => {
    expect(JSON.stringify(portfolioData)).not.toMatch(/paddock/i);
  });
});

// TG-07: the Orion case study. Its words are the owner's own Orion document, copied sentence by
// sentence; a sentence using a word the copy scan bans is left out. Its thirteen walkthrough
// steps come from the approved Look. Every number on the page is one the document states.
// 2026-10-25 (owner's split brief): the data-platform half, walkthrough included, moved to the
// Fathom page and the Orion page became the agent stack. Both pages are held to the same rule.
describe("the Orion case study (TG-07; Fathom removed 2026-11-24)", () => {
  const orion = portfolioData.caseStudies.find((study) => study.id === "orion");

  // Every figure the owner's document states, as the exact phrase it appears in, so a number cannot
  // be swapped for another one that happens to appear somewhere else (27 of 45 cannot become
  // 21 of 45, although 21 Airflow pipelines is true). Sentences left out are not listed.
  const PHRASES_IN_THE_DOCUMENT = [
    "0 of 50", "8 of 50", "27 of 45 (60%)", "27 of 45", "87% (39 of 45)", "6 false alarms on 19 correct changes",
    "625-model", "tier-1", "625 dbt models", "625", "621 of them", "21 Airflow pipelines", "45 real historical bugs",
    "45 held-out bugs", "from 8 open source projects", "50-change benchmark", "50-bug tuning set", "60 scenarios",
    "95 hand-labelled", "0.82 and 0.83", "0.39 with no context", "0.72 to 0.76", "0.56 to 0.58", "1.00", "0.95",
    "16% with no context", "8 to 18%", "18% to 42%", "100% of relevant", "80% got a warning", "80% or more",
    "90% or more", "60%", "$2.77", "$3 to $5", "$30 to $60", "2 min 9 s", "20 minutes", "raised 1",
    "9 got a warning", "3 were raised", "from 45 to about 150", "Hand-check 30", "12 near-misses", "3 or fewer",
    "one false alarm per 20 correct changes", "October 2026",
    // Added 2026-10-25 (owner's request for an updated page), each from Orion's own results notes:
    // pipelinebench/results/agentic-review.md and heldout-sonnet-5-5-*-x3.md (held-out recall over
    // three runs), calitp-history-agent.md (the 26-week history replay), retrieval.md (the search
    // eval), and the owner's "How Orion runs on your Mac" sheet (the ingest counts).
    "64%", "62% to 64% across 3 runs", "76%", "mean of 3 runs", "3 of 6 known bugs", "26 weeks",
    "116 merged changes", "2 of the 6", "0.889", "0.656", "42 hand-labelled", "0.113", "0.562",
    "16 repositories", "1,743 commits", "4,599 pull requests", "943 sections", "21 past agent sessions",
    "the 80% I set", "80% pass mark",
    // Added 2026-10-25 from the owner's "Orion: how it works and how it was built" write-up,
    // section 11, "Tried, and did not win" (retrieval.md and the held-out gated runs).
    "from 0.889 to 0.813", "from 0.615 to 0.148", "100%",
    // Added 2026-10-25 from the owner's "How Orion runs on your Mac" sheet (the architecture
    // drawing) and Orion's own changelog for the parts added since (#64, the daemon's schedule).
    "16 git checkouts", "120 s", "0.6 s", "every 30 s", "every 10 min", "every 30 min", "every 15 min",
    "python3.12", "R@10 0.889", "BM25", "p50",
    // Added 2026-10-25 for the split (owner's brief): Fathom's figures from Orion's
    // pipelinebench results (llm-agents.md for citation recall, partner-calitp-dbt.md for the
    // cal-itp sync, lineage and the 12-commit review, heldout-sonnet-5-5-baseline-x3.md for
    // detection over three runs), and the agent stack's from the owner's sheet and Auspex's first
    // full regrade on his Mac (158 turns, 5 cases).
    "46%", "621 of 625", "4 of 625", "up from 4", "7 to 0", "12 real merged commits", "12 real commits",
    "12 merged commits", "7 warnings, all false", "2 warnings, both correct", "45 real bugs", "74%",
    "73% to 76%", "across 3 runs", "625 models", "16", "4,599", "158 turns", "158", "5 cases",
    "past 80%", "over 80% full",
    // Added 2026-10-25 for the owner's follow-up ("show the bulk and the weight of the work"):
    // Orion's README and docs/hands-free.md at main 20a11d8 (tools, daemon jobs, lesson rungs,
    // about 14,350 lines and 357 tests), and Fathom's README at main d993d56 (version, licence,
    // adapters, rule types, providers, about 14,100 lines and 264 tests) with its results notes
    // (accuracy.md, calitp-history-deterministic.md, calitp-history-model-consumers.md,
    // partner-balboa.md, partner-httpx-sonnet-5-5.md and partner-hono-cobra-sonnet-5-5.md).
    "7 tools", "25 October 2026", "Every 30 s", "Every 15 min", "Every 10 min", "Every 30 min",
    "~14,000 lines", "357 tests", "5 jobs", "5 sources", "3 rankings", "4 rungs", "0 model calls",
    "version 0.1", "Version 0.1", "Apache-2.0", "from 0.18 to 0.42", "0.60 on 45 held-out bugs",
    "7 rule types", "4 warnings in 26 weeks", "0 false alarms a week", "2.23 warnings a week",
    "0.81 false alarms a week", "7 of 43 to 1", "32 DAGs and 53 tasks", "26 merged changes",
    "49 unrelated", "264 tests", "5 adapters", "7 MCP tools", "5 providers", "6 languages",
  ];
  // Numbers the page makes up from its own structure, not from the document: the thirteen steps,
  // each step's place among them, the plan's step numbers, and the figure caption.
  const DERIVED_NUMBERS = [
    /Step (?:[1-9]|1[0-3]) of 13/g, // the readout's place in the run
    /\b[Ss](?:how s|tep )(?:tep )?(?:[1-9]|1[0-3]),/g, // the spoken step names and the "show step" buttons
    /Step [1-7]\./g, // the plan's own numbering
    /Fig 1/g, // the figure caption
    /^M[\d .,HVC-]+$/g, // an arrow path in the architecture drawing (geometry, not a figure)
    /reads risk out of 100/g, // the drawing's description of its dial, which the studio wrote
  ];

  // Model names such as "Sonnet 5.5" are removed before counting, and so are digits stuck to
  // letters, as in the project name h3.
  function numbersIn(text) {
    const withoutModels = text.replace(/\b(?:Sonnet|Opus|Haiku) 5\.5\b/g, "");
    return withoutModels.match(/(?<![A-Za-z])\d+(?:\.\d+)?/g) ?? [];
  }

  // The numbers left in a text once every phrase the document states and every derived number is taken out.
  function unknownNumbersIn(text) {
    const escape = (phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // One pass from the left, so a phrase that starts first is taken whole even where another overlaps it.
    const phrases = new RegExp([...PHRASES_IN_THE_DOCUMENT].sort((x, y) => y.length - x.length).map(escape).join("|"), "g");
    let rest = text.replace(phrases, " ");
    for (const pattern of DERIVED_NUMBERS) rest = rest.replace(pattern, " ");
    return numbersIn(rest);
  }

  it("keeps Orion reachable but unlisted, with its status and no code link (owner brief 2026-11-24)", () => {
    expect(orion.listed).toBe(false);
    expect(orion.card.featured).toBe(false);
    expect(orion.status).toBe("Private · in daily use");
    expect(orion).not.toHaveProperty("codeLink");
    expect(portfolioData.caseStudies.some((study) => study.id === "fathom")).toBe(false);
  });

  it("states only figures the owner's document states, in the phrase it states them (D3)", () => {
    expect(collectStrings(orion).flatMap(unknownNumbersIn)).toEqual([]);
  });

  it("keeps Orion free of the data-platform walkthrough, review and gate (split brief 2026-10-25)", () => {
    expect(collectBlocks(orion).some((block) => block.type === "walkthrough")).toBe(false);
    const text = collectStrings(orion).join("\n");
    expect(text).not.toMatch(/preflight|orion gate|orion review|PipelineBench|dbt/i);
  });

  it("notices a figure that was changed to another one the document also states (D3)", () => {
    expect(unknownNumbersIn("It caught 27 of 45 real historical bugs.")).toEqual([]);
    expect(unknownNumbersIn("It caught 21 of 45 real historical bugs.")).toEqual(["21"]);
    expect(unknownNumbersIn("It made 0 of 50 unsafe decisions, against 9 of 50.")).toEqual(["9", "50"]);
  });

  it("leaves out the sentences that use words the copy scan bans, and the sample verdict (D3)", () => {
    const text = collectStrings(orion).join("\n");
    expect(text).not.toMatch(/95%|sandbox|boundar/i);
    expect(text).not.toMatch(/88\/100|CON-031|INC-230/);
    // Plan step 4's sentence about facts missing from the diff is left out whole, because it names Go.
    expect(text).not.toMatch(/Today's misses need facts|byteLength|Unwrap/);
  });

  it("holds no repository address or link in the Orion text", () => {
    const text = collectStrings(orion).join("\n");
    expect(text).not.toMatch(/github\.com|https?:\/\//i);
  });
});

// TG-08: the Atelier case study. Every sentence on its page is copied from the Atelier README, its
// studio skill, its agent files or the step data of the approved Look; a sentence that uses a
// banned word or states a number is left out whole; the private build system's name is replaced.
describe("the Atelier case study (TG-08)", () => {
  const atelier = portfolioData.caseStudies.find((study) => study.id === "atelier");
  const walkthrough = collectBlocks(atelier).find((block) => block.type === "walkthrough");
  const AGENT_KINDS = ["agent", "tool", "person"];

  // The page states no number. Names with a digit stuck to a letter (W3C, mp4) are not figures, as
  // on the Orion page. Numbers the page makes up from its own structure are stripped first: each
  // phase's place among the twelve, the list numbering, the spoken phase names, the figure caption
  // and the station numerals inside the drawing.
  const DERIVED_NUMBERS = [
    /\b(?:[1-9]|1[0-2]) of 12(?!\d)/g, // "Phase 3 of 12" and the readout's "3 of 12"
    /\b[Ss]how phase (?:[1-9]|1[0-2]),/g, // the "show phase" buttons
    /Fig 1/g, // the figure caption
  ];

  function numbersIn(text) {
    let rest = text;
    for (const pattern of DERIVED_NUMBERS) rest = rest.replace(pattern, " ");
    return rest.match(/(?<![A-Za-z])\d+(?:\.\d+)?/g) ?? [];
  }

  // All the words a visitor reads or hears from the walkthrough once rendered: text, labels and titles.
  function renderedWords() {
    const { container, unmount } = render(createElement(WalkthroughBlock, { block: walkthrough }));
    const numbering = [...container.querySelectorAll(".wt-n")].map((node) => node.textContent);
    container.querySelectorAll(".wt-n, .iso-face-text").forEach((node) => node.remove());
    const attributes = [...container.querySelectorAll("[aria-label], [title], [alt]")].flatMap((node) => [
      node.getAttribute("aria-label"),
      node.getAttribute("title"),
      node.getAttribute("alt"),
    ]);
    const words = [container.textContent, ...attributes.filter(Boolean)].join("\n");
    unmount();
    return { words, numbering };
  }

  it("is unlisted, after the listed studies, with the words Ongoing project and no code link (D7, D8, owner brief 2026-10-21)", () => {
    expect(portfolioData.caseStudies.map((study) => study.id).indexOf("atelier")).toBe(portfolioData.caseStudies.length - 1);
    expect(atelier.listed).toBe(false);
    expect(atelier.status).toBe("Ongoing project");
    expect(atelier).not.toHaveProperty("codeLink");
    expect(atelier.stats).toEqual([]);
  });

  it("states no number anywhere in its data (D6)", () => {
    expect(collectStrings(atelier).flatMap(numbersIn)).toEqual([]);
  });

  it("states no number in what the walkthrough renders, and counts its twelve phases (D6)", () => {
    const { words, numbering } = renderedWords();
    expect(words).toContain("Phase 1 of 12");
    expect(numbersIn(words)).toEqual([]);
    expect(numbering).toEqual(Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0")));
  });

  it("notices a figure that comes in from the sources, and lets a name with a digit in it pass (D6)", () => {
    expect(numbersIn("It takes stills at phone 390, tablet 834, desktop 1440.")).toEqual(["390", "834", "1440"]);
    expect(numbersIn("A score 1 to 10 for each rubric line.")).toEqual(["1", "10"]);
    expect(numbersIn("Exits 1 when a blocking gate fails.")).toEqual(["1"]);
    expect(numbersIn("Node 22.12 or newer, 16 finer steps and a grid of 120 pulsing dots.")).toEqual(["22.12", "16", "120"]);
    expect(numbersIn("Playwright (Apache-2.0) and a scroll.mp4 in W3C Design Tokens.")).toEqual(["2.0"]);
    expect(numbersIn("Phase 3 of 12, Show phase 4, and Fig 1.")).toEqual([]);
  });

  it("leaves out the sentences that use a banned word or state a number, and never reworded them (D6)", () => {
    const text = collectStrings(atelier).join("\n");
    expect(text).not.toMatch(/plugin|atelier:/i);
    expect(text).not.toMatch(/Stage 0|built now/i);
    expect(text).not.toMatch(/Exits|finer steps|pulsing dots|Node 22|Apache-2|Linear's homepage|about three seconds/);
    expect(text).not.toMatch(/phone 390|tablet 834|desktop 1440|score 1 to 10|1 to 7|Before step 2/);
  });

  it("says my build pipeline where the sources name the build system (D6)", () => {
    const text = collectStrings(atelier).join("\n");
    expect(text).toMatch(/my build pipeline/i);
  });

  it("holds no repository address or link in the Atelier text (D8)", () => {
    const text = collectStrings(atelier).join("\n");
    expect(text).not.toMatch(/github\.com|https?:\/\//i);
  });

  it("holds a walkthrough block of twelve uniquely named phases in the studio's order (D10)", () => {
    expect(walkthrough.figure).toBe("atelier-floor");
    expect(walkthrough.autoplay).toBe(false);
    expect(walkthrough.steps.map((step) => step.id)).toEqual([
      "intake", "brief", "strategy", "ideas", "lanes", "rig", "critics", "pick", "refine", "library", "handoff", "visitors",
    ]);
    expect(walkthrough.glowStep).toBe("pick");
    expect(walkthrough.steps.some((step) => step.id === walkthrough.glowStep)).toBe(true);
  });

  it("tags eleven phases built and the last one alone designed, and names where a person decides on three (D10)", () => {
    const designed = walkthrough.steps.filter((step) => step.tag === "designed").map((step) => step.id);
    expect(designed).toEqual(["visitors"]);
    expect(walkthrough.steps.at(-1).id).toBe("visitors");
    expect(walkthrough.steps.filter((step) => step.tag === "built")).toHaveLength(11);
    expect(walkthrough.steps.filter((step) => typeof step.person === "string").map((step) => step.id)).toEqual(["brief", "pick", "handoff"]);
    expect(walkthrough.legend.map((item) => item.term)).toEqual(["built", "designed", "a person decides"]);
  });

  it("gives every agent a name, a kind, a role and the next reader, and every phase a list of agents (D10)", () => {
    let total = 0;
    for (const step of walkthrough.steps) {
      expect(step.label.length).toBeGreaterThan(0);
      expect(step.does.length).toBeGreaterThan(0);
      expect(Array.isArray(step.agents), step.id).toBe(true);
      for (const agent of step.agents) {
        total += 1;
        expect(AGENT_KINDS).toContain(agent.kind);
        for (const key of ["name", "role", "next"]) {
          expect(agent[key]?.length, `${step.id} ${agent.name} ${key}`).toBeGreaterThan(0);
        }
        // Three lines name a tool of the host the studio runs on, so those sentences are left out whole and the card has no such row.
        for (const key of ["reads", "writes"]) {
          const left = ["Engineer writes", "The same lane, rig and critics writes", "Muhammad reads"].includes(`${agent.name} ${key}`);
          if (left) expect(agent[key], `${agent.name} ${key}`).toBeUndefined();
          else expect(agent[key]?.length, `${step.id} ${agent.name} ${key}`).toBeGreaterThan(0);
        }
      }
    }
    expect(total).toBe(16);
    expect(walkthrough.steps.find((step) => step.id === "visitors").agents).toEqual([]);
  });

  it("carries every control, chrome and announcement string in the block, so no component holds words", () => {
    for (const key of ["prev", "next", "replay", "skip", "show"]) expect(walkthrough.controls[key]).toBeTruthy();
    expect(walkthrough.states.still).toBeTruthy();
    for (const key of ["step", "agent"]) expect(walkthrough.announce[key]).toBeTruthy();
    for (const key of ["stepOf", "person", "personInList", "who", "whoInOrder", "noAgents", "backTo", "reads", "writes", "next", "designedSuffix", "showAria"]) {
      expect(walkthrough.labels[key], key).toBeTruthy();
    }
    expect(walkthrough.readout).toBeUndefined();
  });
});

// Owner, 2026-10-21: the Orion walkthrough opens the page in place of the terms grid, and plays
// 15% faster than the Atelier one.
// 2026-10-25 (owner's split brief): the walkthrough moved to Fathom, after its opening problem;
// Orion opens on where it sits, then the record, its tools, search, the daemon, its drawing, Auspex, lessons, the weight of the work and what's next.
describe("Orion page order and pace", () => {
  const orion = findCaseStudy("orion");

  it("follows the brief's order", () => {
    expect(orion.sections.map((section) => section.id)).toEqual(["loop", "record", "tools", "retrieval", "always-on", "architecture", "auspex", "lessons", "weight", "plan"]);
  });

  it("leaves Atelier's walkthrough at the default pace", () => {
    expect(collectBlocks(findCaseStudy("atelier")).find((block) => block.type === "walkthrough").pace).toBeUndefined();
  });
});
