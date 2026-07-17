"""
Database seed script — populates the SQLite database with realistic data.

Run with:  python seed.py
from the backend/ directory.

Creates:
  - 1 default user (Alex Johnson)
  - 4 additional participants
  - 5 meetings with full transcripts, summaries, and action items
  - Topics/tags for meetings
"""

import sys
import os
import json
from datetime import datetime, date, timedelta

# Ensure app package is importable when running from backend/
sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal, create_tables
from app.models.user import User
from app.models.meeting import Meeting, MeetingParticipant, MeetingStatus, MeetingSource
from app.models.transcript import TranscriptEntry
from app.models.summary import Summary, ActionItem, Topic

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def days_ago(n: int) -> datetime:
    return datetime.utcnow() - timedelta(days=n)


# ---------------------------------------------------------------------------
# Seed data definitions
# ---------------------------------------------------------------------------

USERS = [
    {"name": "Alex Johnson",    "email": "alex@company.com",    "avatar_url": "https://api.dicebear.com/7.x/avataaars/svg?seed=alex"},
    {"name": "Sarah Chen",      "email": "sarah@company.com",   "avatar_url": "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah"},
    {"name": "Marcus Williams", "email": "marcus@company.com",  "avatar_url": "https://api.dicebear.com/7.x/avataaars/svg?seed=marcus"},
    {"name": "Priya Patel",     "email": "priya@company.com",   "avatar_url": "https://api.dicebear.com/7.x/avataaars/svg?seed=priya"},
    {"name": "Tom Reynolds",    "email": "tom@company.com",     "avatar_url": "https://api.dicebear.com/7.x/avataaars/svg?seed=tom"},
]

TOPICS_DATA = [
    {"name": "Product",      "color": "#7C3AED"},
    {"name": "Engineering",  "color": "#3B73FF"},
    {"name": "Marketing",    "color": "#E82A73"},
    {"name": "Design",       "color": "#F59E0B"},
    {"name": "Retrospective","color": "#10B981"},
    {"name": "Strategy",     "color": "#6366F1"},
]

# ---------------------------------------------------------------------------
# Meeting 1: Q3 Product Roadmap Planning
# ---------------------------------------------------------------------------

M1_TRANSCRIPT = [
    ("Alex Johnson",    "Alright everyone, let's kick off the Q3 roadmap planning. I want to make sure we align on priorities before we go into sprints.",  0.0,   15.2,  1),
    ("Sarah Chen",      "Sounds good. I've prepared the customer feedback digest from last quarter. The top three pain points are around search latency, mobile app stability, and the onboarding flow.",  15.5,  38.0,  2),
    ("Marcus Williams", "From the engineering side, we've already addressed most of the search latency issues in the last sprint. I'd say we're at about 80% of where we need to be.",  38.5,  55.0,  3),
    ("Alex Johnson",    "Good to hear. Let's scope mobile stability as a P0 for Q3 then. Sarah, can you share the specific crash reports with Marcus's team?",  55.5,  68.0,  4),
    ("Sarah Chen",      "Absolutely. I'll share the Firebase Crashlytics dashboard. We're seeing the most crashes on Android 12 with the image upload feature.",  68.5,  83.0,  5),
    ("Priya Patel",     "For the onboarding flow, I've been working on some redesigns. Can I walk everyone through the Figma prototype?",  83.5,  93.0,  6),
    ("Alex Johnson",    "Yes, please go ahead Priya.",  93.5,  96.0,  7),
    ("Priya Patel",     "So the main change is reducing the onboarding from 7 steps to 4. We combined account setup and profile configuration. Early testing shows a 34% improvement in completion rate.",  96.5, 122.0,  8),
    ("Marcus Williams", "That's a significant improvement. What's the engineering effort estimate?",  122.5, 130.0,  9),
    ("Priya Patel",     "I'd estimate about 2 sprints. Tom, do you agree?",  130.5, 136.0, 10),
    ("Tom Reynolds",    "Yeah, 2 sprints sounds right. The backend API changes are minimal — it's mostly frontend work.",  136.5, 148.0, 11),
    ("Alex Johnson",    "Great. Let's add that to the Q3 roadmap as a P1. Any other items we need to prioritize?",  148.5, 158.0, 12),
    ("Sarah Chen",      "We have a few enterprise customers asking about SSO integration. That's been a blocker for 3 deals in the pipeline.",  158.5, 172.0, 13),
    ("Marcus Williams", "SSO is on our backlog. We could probably get it done in Q3 if we start in sprint 2. It's about 3 weeks of work.",  172.5, 186.0, 14),
    ("Alex Johnson",    "Let's greenlight SSO for Q3. I'll sync with sales to make sure we communicate the timeline to those enterprise prospects. Any blockers from anyone?",  186.5, 202.0, 15),
    ("Tom Reynolds",    "No blockers on my end. Just need the SSO requirements doc from Sarah.",  202.5, 212.0, 16),
    ("Sarah Chen",      "I'll send it over today. I already have the requirements documented from the customer calls.",  212.5, 224.0, 17),
    ("Alex Johnson",    "Perfect. Let me summarize: P0 is mobile stability, P1 is onboarding redesign, P2 is SSO. We'll have a detailed sprint planning next Monday. Thanks everyone.",  224.5, 244.0, 18),
]

M1_SUMMARY = {
    "overview": "The team aligned on Q3 product priorities during this roadmap planning session. Three major initiatives were greenlit: fixing Android mobile stability issues (P0), redesigning the onboarding flow to reduce steps from 7 to 4 (P1), and implementing SSO integration to unblock enterprise sales (P2). Engineering estimates and ownership were confirmed for each initiative.",
    "key_points": [
        "Mobile stability on Android 12 is a P0 — crashes mainly occur during image uploads",
        "Search latency improvements are 80% complete from last quarter's sprint",
        "Onboarding redesign reduces steps from 7 to 4, showing 34% better completion rate in early testing",
        "SSO integration needed to close 3 enterprise deals in the pipeline",
        "Sprint planning scheduled for next Monday",
    ],
    "decisions": [
        "Mobile stability designated as P0 for Q3",
        "Onboarding redesign approved as P1, estimated 2 sprints",
        "SSO integration approved for Q3, starting in Sprint 2",
        "Alex to sync with sales team on enterprise timeline communication",
    ],
}

M1_ACTION_ITEMS = [
    {"text": "Share Firebase Crashlytics dashboard with engineering team", "assignee": "Sarah Chen", "due_days": 1},
    {"text": "Send SSO requirements document to Tom Reynolds", "assignee": "Sarah Chen", "due_days": 1},
    {"text": "Sync with sales team on enterprise SSO timeline", "assignee": "Alex Johnson", "due_days": 3},
    {"text": "Create sprint breakdown for onboarding redesign", "assignee": "Tom Reynolds", "due_days": 5},
]

# ---------------------------------------------------------------------------
# Meeting 2: Frontend Architecture Review
# ---------------------------------------------------------------------------

M2_TRANSCRIPT = [
    ("Marcus Williams", "Thanks for joining everyone. Today we're reviewing the frontend architecture to decide whether to migrate from Pages Router to App Router in Next.js.",  0.0,  16.0,  1),
    ("Tom Reynolds",    "I've done a spike on this. The App Router gives us RSC — React Server Components — which should cut our initial bundle size significantly.",  16.5,  30.0,  2),
    ("Sarah Chen",      "What's the migration effort though? We have over 40 pages.",  30.5,  38.0,  3),
    ("Tom Reynolds",    "I estimated about 3 to 4 weeks. Most pages are straightforward — it's mainly the auth flows and the dashboard that need careful handling.",  38.5,  54.0,  4),
    ("Marcus Williams", "What about TypeScript coverage? Currently we're at around 68%. I'd like us to hit 90% before or during the migration.",  54.5,  66.0,  5),
    ("Tom Reynolds",    "Agreed. We can do TypeScript improvements in parallel as we migrate each page. I'd actually recommend we set strict mode as part of this.",  66.5,  80.0,  6),
    ("Priya Patel",     "From a design perspective, does the migration affect component behavior? I don't want our animations breaking.",  80.5,  92.0,  7),
    ("Tom Reynolds",    "Client components still work exactly the same way. Framer Motion will work fine. It's just the server components that can't use browser APIs.",  92.5, 107.0,  8),
    ("Marcus Williams", "What about our state management? We're using Zustand.",  107.5, 114.0,  9),
    ("Tom Reynolds",    "Zustand works in client components. We might want to look at using React Query for server-state and keep Zustand for UI state only.",  114.5, 130.0, 10),
    ("Sarah Chen",      "That makes sense. It would also make testing easier since we can mock API calls more cleanly.",  130.5, 142.0, 11),
    ("Marcus Williams", "Alright, I think we're aligned. Tom, can you create the migration plan with milestones?",  142.5, 152.0, 12),
    ("Tom Reynolds",    "Will do. I'll have it ready by Thursday.",  152.5, 158.0, 13),
    ("Marcus Williams", "Great. Let's plan to start the migration in sprint 3. Any final concerns?",  158.5, 167.0, 14),
    ("Priya Patel",     "Just make sure we test all animations thoroughly before shipping. We've had regressions before.",  167.5, 178.0, 15),
    ("Marcus Williams", "Noted. We'll add animation regression tests to our checklist.",  178.5, 187.0, 16),
]

M2_SUMMARY = {
    "overview": "The engineering team reviewed and approved the migration from Next.js Pages Router to App Router. The migration will improve performance through React Server Components and reduce initial bundle size. The team agreed to improve TypeScript coverage to 90% during migration and adopt React Query for server state management alongside Zustand for UI state.",
    "key_points": [
        "App Router migration will enable React Server Components, significantly reducing bundle size",
        "Migration estimated at 3-4 weeks across 40+ pages",
        "Current TypeScript coverage is 68% — target is 90% post-migration",
        "Zustand will be retained for UI state; React Query adopted for server/API state",
        "Framer Motion animations will continue to work in client components",
    ],
    "decisions": [
        "Approved migration to Next.js App Router, starting Sprint 3",
        "TypeScript strict mode to be enabled during migration",
        "React Query adopted for server state management",
        "Animation regression tests to be added to release checklist",
    ],
}

M2_ACTION_ITEMS = [
    {"text": "Create App Router migration plan with sprint milestones", "assignee": "Tom Reynolds", "due_days": 3},
    {"text": "Set up TypeScript strict mode config in a test branch", "assignee": "Tom Reynolds", "due_days": 5},
    {"text": "Add animation regression test suite to CI pipeline", "assignee": "Marcus Williams", "due_days": 7},
]

# ---------------------------------------------------------------------------
# Meeting 3: Marketing Campaign Strategy
# ---------------------------------------------------------------------------

M3_TRANSCRIPT = [
    ("Sarah Chen",      "Good morning everyone. This session is to plan our Q3 marketing campaign for the product launch.",  0.0,   12.0,  1),
    ("Alex Johnson",    "I'd like us to focus on the enterprise segment. We have a strong product story now with the new SSO and analytics features.",  12.5,   26.0,  2),
    ("Sarah Chen",      "Agreed. I've been working on positioning. The key differentiator we want to highlight is 'Meeting intelligence at scale' — something our competitors don't do well.",  26.5,   44.0,  3),
    ("Priya Patel",     "From a design standpoint, I'm working on new visual assets for LinkedIn and the landing page. Should we go with the dark aesthetic or lighter?",  44.5,   58.0,  4),
    ("Alex Johnson",    "Let's go dark. It looks more premium and aligns with how enterprise buyers perceive software quality.",  58.5,   68.0,  5),
    ("Sarah Chen",      "For the campaign channels, I'm thinking LinkedIn Ads, targeted email to our existing free tier users, and a webinar series. What's our budget for Q3?",  68.5,   83.0,  6),
    ("Alex Johnson",    "Marketing has $45,000 for Q3. I'd suggest 60% on LinkedIn, 25% on webinar production, and 15% on email tooling.",  83.5,   98.0,  7),
    ("Sarah Chen",      "That works. For the webinar, I was thinking we do a live 'how to run better meetings with AI' series. Guest speakers would give us credibility.",  98.5,  116.0,  8),
    ("Priya Patel",     "I can design the webinar materials and social graphics in parallel with the landing page update.",  116.5, 126.0,  9),
    ("Alex Johnson",    "The campaign should launch no later than August 15th to align with our product launch. That gives us about 4 weeks.",  126.5, 138.0, 10),
    ("Sarah Chen",      "Four weeks is tight but doable if we start copywriting this week. I'll need final product screenshots from the team by next Friday.",  138.5, 153.0, 11),
    ("Priya Patel",     "I'll have the screenshots ready. I'll also prepare two variations of the landing page hero for A/B testing.",  153.5, 165.0, 12),
    ("Alex Johnson",    "Perfect. Sarah, can you draft the campaign brief and send it to all stakeholders by end of week?",  165.5, 176.0, 13),
    ("Sarah Chen",      "Yes, I'll have it done by Friday. I'll include the messaging framework, channel plan, and KPIs.",  176.5, 190.0, 14),
]

M3_SUMMARY = {
    "overview": "The team finalized the Q3 marketing campaign strategy focused on the enterprise segment. The campaign theme is 'Meeting intelligence at scale' and will launch by August 15th. Budget of $45,000 was allocated across LinkedIn Ads (60%), webinar production (25%), and email tooling (15%). A webinar series on AI-powered meetings will serve as the cornerstone content.",
    "key_points": [
        "Enterprise segment is the primary target for Q3 campaign",
        "Positioning theme: 'Meeting intelligence at scale'",
        "Dark visual aesthetic chosen to appeal to enterprise buyers",
        "Total marketing budget: $45,000 for Q3",
        "Campaign launch deadline: August 15th",
        "Webinar series on 'running better meetings with AI' to anchor the campaign",
    ],
    "decisions": [
        "Dark aesthetic approved for all campaign assets",
        "Budget split: 60% LinkedIn, 25% webinar, 15% email tooling",
        "Landing page hero will have 2 A/B test variations",
        "Campaign launch target: August 15th",
    ],
}

M3_ACTION_ITEMS = [
    {"text": "Draft campaign brief with messaging framework, channel plan, and KPIs", "assignee": "Sarah Chen", "due_days": 4},
    {"text": "Prepare product screenshots for campaign assets", "assignee": "Priya Patel", "due_days": 7},
    {"text": "Design two landing page hero variations for A/B testing", "assignee": "Priya Patel", "due_days": 10},
    {"text": "Identify and reach out to 3 potential webinar guest speakers", "assignee": "Sarah Chen", "due_days": 7},
]

# ---------------------------------------------------------------------------
# Meeting 4: Design System Workshop
# ---------------------------------------------------------------------------

M4_TRANSCRIPT = [
    ("Priya Patel",     "Welcome everyone to our design system workshop. Today's goal is to establish our component library standards and ensure consistency across all product surfaces.",  0.0,   18.0,  1),
    ("Tom Reynolds",    "I've been thinking about this — should we adopt an existing system like Radix UI primitives as our base, or build fully from scratch?",  18.5,   33.0,  2),
    ("Priya Patel",     "Great question. My recommendation is to use Radix UI as the accessibility foundation and layer our brand tokens on top. This gives us accessible components without reinventing the wheel.",  33.5,   52.0,  3),
    ("Marcus Williams", "I agree with that approach. Accessibility is non-negotiable, and Radix handles a lot of ARIA complexity for us.",  52.5,   64.0,  4),
    ("Priya Patel",     "Exactly. Now let's talk about our token system. I've defined four categories: color, typography, spacing, and motion. Let me walk through each.",  64.5,   78.0,  5),
    ("Priya Patel",     "For color, we have our primary palette — purple 600 as the main brand color — neutral grays for backgrounds and surfaces, and semantic colors for success, warning, and error states.",  78.5,  100.0,  6),
    ("Tom Reynolds",    "Are we going full dark mode? Or supporting both?",  100.5, 107.0,  7),
    ("Priya Patel",     "We're starting dark-first. Light mode support will come later. All color tokens should use CSS custom properties so we can theme them.",  107.5, 122.0,  8),
    ("Marcus Williams", "What's the plan for documentation? Engineers need to know which component to use when.",  122.5, 133.0,  9),
    ("Priya Patel",     "I'm setting up Storybook for the component library. Each component will have usage guidelines, props documentation, and examples.",  133.5, 148.0, 10),
    ("Tom Reynolds",    "Should we also add visual regression testing? Tools like Chromatic or Percy can catch UI regressions automatically.",  148.5, 163.0, 11),
    ("Priya Patel",     "Yes, let's add Chromatic. It integrates with Storybook perfectly. Marcus, can your team set that up in CI?",  163.5, 176.0, 12),
    ("Marcus Williams", "Absolutely. I'll set up the Chromatic integration with our GitHub Actions workflow this week.",  176.5, 188.0, 13),
    ("Priya Patel",     "Great. Last topic: naming conventions. All components should use PascalCase, all tokens should use kebab-case with the prefix 'ff-'. For example, ff-color-primary.",  188.5, 208.0, 14),
    ("Tom Reynolds",    "Should we have a migration guide for existing components?",  208.5, 216.0, 15),
    ("Priya Patel",     "Yes. I'll write a migration guide and we'll do a gradual rollout — new features use the design system first, then we backfill existing components.",  216.5, 232.0, 16),
    ("Alex Johnson",    "This sounds really solid. When will the first version be ready for engineers to use?",  232.5, 242.0, 17),
    ("Priya Patel",     "I'm targeting end of next week for the core components: buttons, inputs, cards, badges, and typography. Then we'll iterate from there.",  242.5, 258.0, 18),
]

M4_SUMMARY = {
    "overview": "The team conducted a design system workshop to establish component library standards. The team agreed to use Radix UI as the accessibility foundation with custom brand tokens layered on top. A dark-first color system using CSS custom properties was approved. Documentation will be handled through Storybook, with Chromatic integration for visual regression testing in CI.",
    "key_points": [
        "Radix UI chosen as accessibility foundation for all components",
        "Color tokens based on purple-600 brand color with CSS custom properties for theming",
        "Dark mode first approach; light mode support planned for later",
        "Storybook will serve as the component documentation platform",
        "Chromatic integration for visual regression testing in GitHub Actions CI",
        "Naming convention: PascalCase for components, 'ff-' prefix + kebab-case for tokens",
    ],
    "decisions": [
        "Radix UI adopted as component primitive foundation",
        "Dark-first design system with CSS custom properties",
        "Storybook + Chromatic approved for documentation and visual regression",
        "Core components (buttons, inputs, cards, badges, typography) ready end of next week",
        "Gradual migration: new features use design system first",
    ],
}

M4_ACTION_ITEMS = [
    {"text": "Set up Chromatic visual regression testing in GitHub Actions CI", "assignee": "Marcus Williams", "due_days": 5},
    {"text": "Build core design system components (buttons, inputs, cards, badges, typography)", "assignee": "Priya Patel", "due_days": 7},
    {"text": "Write design system migration guide for existing components", "assignee": "Priya Patel", "due_days": 10},
    {"text": "Configure Storybook with brand theme and dark mode support", "assignee": "Tom Reynolds", "due_days": 7},
]

# ---------------------------------------------------------------------------
# Meeting 5: Sprint 24 Retrospective
# ---------------------------------------------------------------------------

M5_TRANSCRIPT = [
    ("Marcus Williams", "Alright team, let's do our Sprint 24 retro. I'll start with what went well.",  0.0,  10.0,  1),
    ("Marcus Williams", "We shipped the search performance improvements ahead of schedule, which was great. And the code review turnaround time improved from 2 days to under 8 hours.",  10.5,  27.0,  2),
    ("Tom Reynolds",    "I'd add that our test coverage went up from 62% to 71%. Small steps, but going in the right direction.",  27.5,  39.0,  3),
    ("Sarah Chen",      "From the product side, the user feedback on the new notification system was very positive. NPS for that feature was 72.",  39.5,  52.0,  4),
    ("Alex Johnson",    "Those are all wins. Now let's talk about what didn't go well.",  52.5,  59.0,  5),
    ("Tom Reynolds",    "The biggest issue for me was the scope creep on the notifications feature. It started as a 1-week task and turned into 2.5 weeks.",  59.5,  73.0,  6),
    ("Priya Patel",     "Agreed. The design kept changing mid-sprint because we didn't finalize requirements upfront. I'd like us to enforce a 'design freeze' 2 days before sprint start.",  73.5,  92.0,  7),
    ("Marcus Williams", "That's a good process suggestion. Let's formalize that.",  92.5,  99.0,  8),
    ("Sarah Chen",      "I also want to flag that our QA process was too rushed at the end. We shipped 2 bugs that could have been caught with better regression testing.",  99.5, 115.0,  9),
    ("Alex Johnson",    "What do we need to fix that?",  115.5, 120.0, 10),
    ("Sarah Chen",      "I think we need dedicated QA time in the sprint — at least 3 days before the release date, not the day before.",  120.5, 132.0, 11),
    ("Marcus Williams", "Agreed. I'll update the sprint template to include QA buffer time. Any other improvement suggestions?",  132.5, 143.0, 12),
    ("Tom Reynolds",    "I'd like us to start doing async standups via Slack instead of the daily 9 AM call. It's disruptive for deep work in the mornings.",  143.5, 157.0, 13),
    ("Alex Johnson",    "I'm open to trying that for Sprint 25. Let's try async for 2 weeks and see if velocity improves.",  157.5, 169.0, 14),
    ("Marcus Williams", "Great. Let's wrap up: design freeze policy, 3-day QA buffer, async standups trial starting Sprint 25. I'll update our team handbook with these.",  169.5, 185.0, 15),
]

M5_SUMMARY = {
    "overview": "Sprint 24 retrospective identified several wins including ahead-of-schedule search improvements, faster code review cycles, test coverage growth, and strong user reception of the notification system. Key issues raised were scope creep on the notifications feature, insufficient QA buffer time, and disruption from synchronous morning standups. Three process improvements were agreed upon for Sprint 25.",
    "key_points": [
        "Search performance shipped ahead of schedule",
        "Code review turnaround improved from 2 days to under 8 hours",
        "Test coverage grew from 62% to 71%",
        "Notification system NPS: 72 — very positive reception",
        "Notifications feature had scope creep: 1 week planned, 2.5 weeks actual",
        "2 bugs shipped that regression testing should have caught",
    ],
    "decisions": [
        "Design freeze policy: designs must be finalized 2 days before sprint start",
        "QA buffer: minimum 3 dedicated QA days before each release",
        "Async standups via Slack to trial for Sprint 25 (2-week trial)",
        "Team handbook to be updated with new process rules",
    ],
}

M5_ACTION_ITEMS = [
    {"text": "Update sprint template with design freeze and QA buffer policies", "assignee": "Marcus Williams", "due_days": 2},
    {"text": "Update team handbook with new Sprint 25 process changes", "assignee": "Marcus Williams", "due_days": 3},
    {"text": "Set up async standup workflow in Slack with standup bot", "assignee": "Tom Reynolds", "due_days": 3},
]

# ---------------------------------------------------------------------------
# Seed execution
# ---------------------------------------------------------------------------

def seed():
    print("[SEED] Starting database seed...")
    db = SessionLocal()

    try:
        # Check if already seeded
        existing = db.query(User).first()
        if existing:
            print("[OK] Database already seeded. Run with --force to re-seed.")
            return

        # --- Users ---
        print("[SEED] Creating users...")
        user_objects = []
        for u in USERS:
            user = User(**u)
            db.add(user)
            user_objects.append(user)
        db.flush()  # Get IDs

        alex, sarah, marcus, priya, tom = user_objects

        # --- Topics ---
        print("[SEED] Creating topics...")
        topic_objects = {}
        for t in TOPICS_DATA:
            topic = Topic(**t)
            db.add(topic)
            topic_objects[t["name"]] = topic
        db.flush()

        # ---------------------------------------------------------------------------
        # Meeting 1
        # ---------------------------------------------------------------------------
        print("[SEED] Creating Meeting 1: Q3 Product Roadmap Planning...")
        m1 = Meeting(
            title="Q3 Product Roadmap Planning",
            date=days_ago(2),
            duration_seconds=2760,  # 46 min
            host_id=alex.id,
            status=MeetingStatus.READY,
            source=MeetingSource.ZOOM,
        )
        db.add(m1)
        db.flush()

        for name, email, is_host, user in [
            ("Alex Johnson", "alex@company.com", True, alex),
            ("Sarah Chen", "sarah@company.com", False, sarah),
            ("Marcus Williams", "marcus@company.com", False, marcus),
            ("Priya Patel", "priya@company.com", False, priya),
            ("Tom Reynolds", "tom@company.com", False, tom),
        ]:
            db.add(MeetingParticipant(meeting_id=m1.id, user_id=user.id, name=name, email=email, is_host=is_host))

        for speaker, text, start, end, seq in M1_TRANSCRIPT:
            db.add(TranscriptEntry(meeting_id=m1.id, speaker_name=speaker, text=text, start_time=start, end_time=end, sequence=seq))

        s1 = Summary(meeting_id=m1.id, overview=M1_SUMMARY["overview"])
        s1.key_points = M1_SUMMARY["key_points"]
        s1.decisions = M1_SUMMARY["decisions"]
        db.add(s1)

        for ai in M1_ACTION_ITEMS:
            assignee_user = next((u for u in user_objects if u.name == ai["assignee"]), None)
            db.add(ActionItem(
                meeting_id=m1.id,
                text=ai["text"],
                assignee_name=ai["assignee"],
                assignee_id=assignee_user.id if assignee_user else None,
                due_date=date.today() + timedelta(days=ai["due_days"]),
            ))

        m1.topics.append(topic_objects["Product"])
        m1.topics.append(topic_objects["Strategy"])

        # ---------------------------------------------------------------------------
        # Meeting 2
        # ---------------------------------------------------------------------------
        print("[SEED] Creating Meeting 2: Frontend Architecture Review...")
        m2 = Meeting(
            title="Frontend Architecture Review",
            date=days_ago(5),
            duration_seconds=1980,  # 33 min
            host_id=marcus.id,
            status=MeetingStatus.READY,
            source=MeetingSource.GOOGLE_MEET,
        )
        db.add(m2)
        db.flush()

        for name, email, is_host, user in [
            ("Marcus Williams", "marcus@company.com", True, marcus),
            ("Tom Reynolds", "tom@company.com", False, tom),
            ("Sarah Chen", "sarah@company.com", False, sarah),
            ("Priya Patel", "priya@company.com", False, priya),
        ]:
            db.add(MeetingParticipant(meeting_id=m2.id, user_id=user.id, name=name, email=email, is_host=is_host))

        for speaker, text, start, end, seq in M2_TRANSCRIPT:
            db.add(TranscriptEntry(meeting_id=m2.id, speaker_name=speaker, text=text, start_time=start, end_time=end, sequence=seq))

        s2 = Summary(meeting_id=m2.id, overview=M2_SUMMARY["overview"])
        s2.key_points = M2_SUMMARY["key_points"]
        s2.decisions = M2_SUMMARY["decisions"]
        db.add(s2)

        for ai in M2_ACTION_ITEMS:
            assignee_user = next((u for u in user_objects if u.name == ai["assignee"]), None)
            db.add(ActionItem(
                meeting_id=m2.id,
                text=ai["text"],
                assignee_name=ai["assignee"],
                assignee_id=assignee_user.id if assignee_user else None,
                due_date=date.today() + timedelta(days=ai["due_days"]),
            ))

        m2.topics.append(topic_objects["Engineering"])

        # ---------------------------------------------------------------------------
        # Meeting 3
        # ---------------------------------------------------------------------------
        print("[SEED] Creating Meeting 3: Marketing Campaign Strategy...")
        m3 = Meeting(
            title="Marketing Campaign Strategy — Q3 Launch",
            date=days_ago(8),
            duration_seconds=1680,  # 28 min
            host_id=sarah.id,
            status=MeetingStatus.READY,
            source=MeetingSource.TEAMS,
        )
        db.add(m3)
        db.flush()

        for name, email, is_host, user in [
            ("Sarah Chen", "sarah@company.com", True, sarah),
            ("Alex Johnson", "alex@company.com", False, alex),
            ("Priya Patel", "priya@company.com", False, priya),
        ]:
            db.add(MeetingParticipant(meeting_id=m3.id, user_id=user.id, name=name, email=email, is_host=is_host))

        for speaker, text, start, end, seq in M3_TRANSCRIPT:
            db.add(TranscriptEntry(meeting_id=m3.id, speaker_name=speaker, text=text, start_time=start, end_time=end, sequence=seq))

        s3 = Summary(meeting_id=m3.id, overview=M3_SUMMARY["overview"])
        s3.key_points = M3_SUMMARY["key_points"]
        s3.decisions = M3_SUMMARY["decisions"]
        db.add(s3)

        for ai in M3_ACTION_ITEMS:
            assignee_user = next((u for u in user_objects if u.name == ai["assignee"]), None)
            db.add(ActionItem(
                meeting_id=m3.id,
                text=ai["text"],
                assignee_name=ai["assignee"],
                assignee_id=assignee_user.id if assignee_user else None,
                due_date=date.today() + timedelta(days=ai["due_days"]),
            ))

        m3.topics.append(topic_objects["Marketing"])
        m3.topics.append(topic_objects["Strategy"])

        # ---------------------------------------------------------------------------
        # Meeting 4
        # ---------------------------------------------------------------------------
        print("[SEED] Creating Meeting 4: Design System Workshop...")
        m4 = Meeting(
            title="Design System Workshop — Component Library Standards",
            date=days_ago(12),
            duration_seconds=3300,  # 55 min
            host_id=priya.id,
            status=MeetingStatus.READY,
            source=MeetingSource.UPLOAD,
        )
        db.add(m4)
        db.flush()

        for name, email, is_host, user in [
            ("Priya Patel", "priya@company.com", True, priya),
            ("Tom Reynolds", "tom@company.com", False, tom),
            ("Marcus Williams", "marcus@company.com", False, marcus),
            ("Alex Johnson", "alex@company.com", False, alex),
        ]:
            db.add(MeetingParticipant(meeting_id=m4.id, user_id=user.id, name=name, email=email, is_host=is_host))

        for speaker, text, start, end, seq in M4_TRANSCRIPT:
            db.add(TranscriptEntry(meeting_id=m4.id, speaker_name=speaker, text=text, start_time=start, end_time=end, sequence=seq))

        s4 = Summary(meeting_id=m4.id, overview=M4_SUMMARY["overview"])
        s4.key_points = M4_SUMMARY["key_points"]
        s4.decisions = M4_SUMMARY["decisions"]
        db.add(s4)

        for ai in M4_ACTION_ITEMS:
            assignee_user = next((u for u in user_objects if u.name == ai["assignee"]), None)
            db.add(ActionItem(
                meeting_id=m4.id,
                text=ai["text"],
                assignee_name=ai["assignee"],
                assignee_id=assignee_user.id if assignee_user else None,
                due_date=date.today() + timedelta(days=ai["due_days"]),
            ))

        m4.topics.append(topic_objects["Design"])
        m4.topics.append(topic_objects["Engineering"])

        # ---------------------------------------------------------------------------
        # Meeting 5
        # ---------------------------------------------------------------------------
        print("[SEED] Creating Meeting 5: Sprint 24 Retrospective...")
        m5 = Meeting(
            title="Sprint 24 Retrospective",
            date=days_ago(15),
            duration_seconds=1320,  # 22 min
            host_id=marcus.id,
            status=MeetingStatus.READY,
            source=MeetingSource.GOOGLE_MEET,
        )
        db.add(m5)
        db.flush()

        for name, email, is_host, user in [
            ("Marcus Williams", "marcus@company.com", True, marcus),
            ("Tom Reynolds", "tom@company.com", False, tom),
            ("Sarah Chen", "sarah@company.com", False, sarah),
            ("Priya Patel", "priya@company.com", False, priya),
            ("Alex Johnson", "alex@company.com", False, alex),
        ]:
            db.add(MeetingParticipant(meeting_id=m5.id, user_id=user.id, name=name, email=email, is_host=is_host))

        for speaker, text, start, end, seq in M5_TRANSCRIPT:
            db.add(TranscriptEntry(meeting_id=m5.id, speaker_name=speaker, text=text, start_time=start, end_time=end, sequence=seq))

        s5 = Summary(meeting_id=m5.id, overview=M5_SUMMARY["overview"])
        s5.key_points = M5_SUMMARY["key_points"]
        s5.decisions = M5_SUMMARY["decisions"]
        db.add(s5)

        for ai in M5_ACTION_ITEMS:
            assignee_user = next((u for u in user_objects if u.name == ai["assignee"]), None)
            db.add(ActionItem(
                meeting_id=m5.id,
                text=ai["text"],
                assignee_name=ai["assignee"],
                assignee_id=assignee_user.id if assignee_user else None,
                due_date=date.today() + timedelta(days=ai["due_days"]),
            ))

        m5.topics.append(topic_objects["Retrospective"])
        m5.topics.append(topic_objects["Engineering"])

        # ---------------------------------------------------------------------------
        # Commit everything
        # ---------------------------------------------------------------------------
        db.commit()
        print()
        print("[OK] Seed complete!")
        print(f"   Users: {len(USERS)} created")
        print(f"   Meetings: 5 created")
        print(f"   Transcript entries: {sum(len(t) for t in [M1_TRANSCRIPT, M2_TRANSCRIPT, M3_TRANSCRIPT, M4_TRANSCRIPT, M5_TRANSCRIPT])}")
        print(f"   Action items: {sum(len(a) for a in [M1_ACTION_ITEMS, M2_ACTION_ITEMS, M3_ACTION_ITEMS, M4_ACTION_ITEMS, M5_ACTION_ITEMS])}")
        print(f"   Topics: {len(TOPICS_DATA)}")

    except Exception as e:
        db.rollback()
        print(f"[ERROR] Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    create_tables()
    seed()
