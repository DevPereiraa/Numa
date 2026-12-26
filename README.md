# Numa

**See the person, not just the profile.** A People Experience and talent platform that helps companies know, develop and value the people behind the job titles. It is a frontend-only demo for a fictional company, Numa Studio: 25 people, 5 departments and 5 teams.

<p>
  <a href="docs/screens/profile-web-full.webp"><img src="docs/screens/profile-web.webp" width="76%" alt="My Profile on the web"></a>
  <a href="docs/screens/profile-mobile-full.webp"><img src="docs/screens/profile-mobile.webp" width="21%" alt="My Profile on mobile"></a>
</p>

- **Two experiences:** Employee, and People & Culture for managers.
- **Three languages** (English, Portuguese, Spanish) and **light and dark themes**, switched without reloading.
- **Privacy by section:** people decide who sees what, and the interface always shows it.
- **Everything is saved in the browser.** No backend and no external APIs.

## Run

```bash
npm install
npm run dev      # development
npm run build    # type check + production build
npm run preview  # serve the build
```

Built with React 19, TypeScript, Vite, React Router, Recharts, date-fns and Lucide.

## Demo profiles

Switch between them from the avatar, at the top right.

| Person | Role | Sees |
| --- | --- | --- |
| Emily Parker | Senior Product Designer | Employee experience |
| Luke Foster | Frontend Engineer | Employee experience |
| Ryan Mitchell | Design Lead | Employee and People & Culture, for the people Ryan manages |
| Angela Robinson | Head of People & Culture | Employee and People & Culture, for the whole company |

## Screens

Web on the left, mobile on the right. Click an image to open the full page.

- **Personal:** [My Profile](#my-profile) · [My Mood](#my-mood) · [My Development](#my-development) · [My Voice](#my-voice) · [My Journal](#my-journal)
- **People:** [People Directory](#people-directory) · [Person profile](#person-profile) · [Teams](#teams) · [Skills & Talents](#skills--talents) · [Connections](#connections) · [Recognition](#recognition) · [One-on-Ones](#one-on-ones)
- **Management:** [Team Insights](#team-insights) · [Development Plans](#development-plans)
- **Workspace:** [Overview](#overview) · [Organization](#organization) · [Settings](#settings)

### Personal

#### My Profile

`/profile`: The heart of the product: one person, seen whole. The header combines a cut-out portrait, the name, availability, sticky notes and the feelings the person recorded.

- Introduction, core values, skills, work preferences, work style, What I bring / What I need, goals, notes and a journey timeline, all editable in place.
- A visibility badge on each section shows who can see it, and **Preview as** shows the page as a teammate, anyone or your manager would see it.
- Profile completeness is only a guide to what is left to fill in, never a score.

<p>
  <a href="docs/screens/profile-web-full.webp"><img src="docs/screens/profile-web.webp" width="76%" alt="My Profile on the web"></a>
  <a href="docs/screens/profile-mobile-full.webp"><img src="docs/screens/profile-mobile.webp" width="21%" alt="My Profile on mobile"></a>
</p>

#### My Mood

`/mood`: A voluntary check-in about feelings, energy, motivation and what influenced the day. Any question can be skipped.

- Weekly bubbles, a mood timeline (7 or 30 days), energy and motivation trends, and personal reflections.
- Private by default, with a switch to leave the anonymous team averages at any time.

<p>
  <a href="docs/screens/mood-web-full.webp"><img src="docs/screens/mood-web.webp" width="76%" alt="My Mood on the web"></a>
  <a href="docs/screens/mood-mobile-full.webp"><img src="docs/screens/mood-mobile.webp" width="21%" alt="My Mood on mobile"></a>
</p>

#### My Development

`/development`: Where the person wants to go and how they are getting there.

- Career goals for the next months, the next year or two, and one day.
- Growth plans with steps, due date, progress, feedback and status.
- Development areas (want to learn, developing, confident) and a list of achievements.

<p>
  <a href="docs/screens/development-web-full.webp"><img src="docs/screens/development-web.webp" width="76%" alt="My Development on the web"></a>
  <a href="docs/screens/development-mobile-full.webp"><img src="docs/screens/development-mobile.webp" width="21%" alt="My Development on mobile"></a>
</p>

#### My Voice

`/voice`: A spoken introduction of up to 90 seconds, recorded with the browser microphone.

- Record, pause, resume, play, delete and record again, with a live waveform.
- A written version for anyone who cannot or would rather not listen.
- Recordings stay in the browser. The demo voices are synthesised and labelled as such.

<p>
  <a href="docs/screens/voice-web-full.webp"><img src="docs/screens/voice-web.webp" width="76%" alt="My Voice on the web"></a>
  <a href="docs/screens/voice-mobile-full.webp"><img src="docs/screens/voice-mobile.webp" width="21%" alt="My Voice on mobile"></a>
</p>

#### My Journal

`/journal`: A quiet place for longer entries and short notes, grouped by month.

- Writing prompts for when the page is blank.
- Each entry has its own visibility, and starts private.

<p>
  <a href="docs/screens/journal-web-full.webp"><img src="docs/screens/journal-web.webp" width="76%" alt="My Journal on the web"></a>
  <a href="docs/screens/journal-mobile-full.webp"><img src="docs/screens/journal-mobile.webp" width="21%" alt="My Journal on mobile"></a>
</p>

### People

#### People Directory

`/people`: Everyone at the studio, with photo, role, main skills, values and a short introduction.

- Search by name; filter by department, skill, location and availability; sort the results.

<p>
  <a href="docs/screens/people-web-full.webp"><img src="docs/screens/people-web.webp" width="76%" alt="People Directory on the web"></a>
  <a href="docs/screens/people-mobile-full.webp"><img src="docs/screens/people-mobile.webp" width="21%" alt="People Directory on mobile"></a>
</p>

#### Person profile

`/people/:id`: A colleague’s full profile, showing only what they chose to share with you.

- Recognise them or plan a conversation from the header.
- The page says which sections are not shared, instead of hiding that they exist.

<p>
  <a href="docs/screens/person-web-full.webp"><img src="docs/screens/person-web.webp" width="76%" alt="Person profile on the web"></a>
  <a href="docs/screens/person-mobile-full.webp"><img src="docs/screens/person-mobile.webp" width="21%" alt="Person profile on mobile"></a>
</p>

#### Teams

`/teams`: The five teams as constellations of people. Choose one to see what it is made of.

- Manager, members, shared goals and common interests.
- Team composition shows how skills are spread across areas, with no individual comparison.

<p>
  <a href="docs/screens/teams-web-full.webp"><img src="docs/screens/teams-web.webp" width="76%" alt="Teams on the web"></a>
  <a href="docs/screens/teams-mobile-full.webp"><img src="docs/screens/teams-mobile.webp" width="21%" alt="Teams on mobile"></a>
</p>

#### Skills & Talents

`/skills`: A map of the knowledge people chose to share.

- **Explore** a skill to see who knows it and who wants to learn it.
- **Skills matrix**, distribution **by team** and your own **collections** of skills.
- Levels are self-declared.

<p>
  <a href="docs/screens/skills-web-full.webp"><img src="docs/screens/skills-web.webp" width="76%" alt="Skills & Talents on the web"></a>
  <a href="docs/screens/skills-mobile-full.webp"><img src="docs/screens/skills-mobile.webp" width="21%" alt="Skills & Talents on mobile"></a>
</p>

#### Connections

`/connections`: Suggestions for people worth talking to, based only on shared information. Each one says why.

- People who can teach you, learn from you, share your interests or complement your skills.
- Available mentors and interest groups to join or create.

<p>
  <a href="docs/screens/connections-web-full.webp"><img src="docs/screens/connections-web.webp" width="76%" alt="Connections on the web"></a>
  <a href="docs/screens/connections-mobile-full.webp"><img src="docs/screens/connections-mobile.webp" width="21%" alt="Connections on mobile"></a>
</p>

#### Recognition

`/recognition`: A wall of thanks, each message tied to one of the company values.

- Send recognition, filter by value, and see what you received or gave.

<p>
  <a href="docs/screens/recognition-web-full.webp"><img src="docs/screens/recognition-web.webp" width="76%" alt="Recognition on the web"></a>
  <a href="docs/screens/recognition-mobile-full.webp"><img src="docs/screens/recognition-mobile.webp" width="21%" alt="Recognition on mobile"></a>
</p>

#### One-on-Ones

`/one-on-ones`: Conversations between two people: prepare, talk, and remember what was agreed.

- Topics, notes and next steps with an owner; open commitments carry over from earlier conversations.
- Every note has its own visibility, starting with “Only me”. Past conversations stay in the history.

<p>
  <a href="docs/screens/one-on-ones-web-full.webp"><img src="docs/screens/one-on-ones-web.webp" width="76%" alt="One-on-Ones on the web"></a>
  <a href="docs/screens/one-on-ones-mobile-full.webp"><img src="docs/screens/one-on-ones-mobile.webp" width="21%" alt="One-on-Ones on mobile"></a>
</p>

### Management

#### Team Insights

`/insights`: Aggregated signals that help a manager start better conversations. Never individual scores.

- Engagement, check-in participation, development progress, recognition, career goals, skills and work preferences.
- Feelings appear only for groups of 5 or more people who opted in. Choose the Signal team to see the data withheld.

<p>
  <a href="docs/screens/insights-web-full.webp"><img src="docs/screens/insights-web.webp" width="76%" alt="Team Insights on the web"></a>
  <a href="docs/screens/insights-mobile-full.webp"><img src="docs/screens/insights-mobile.webp" width="21%" alt="Team Insights on mobile"></a>
</p>

#### Development Plans

`/plans`: The plans people shared with their manager or with People & Culture.

- Create plans, update steps, add milestones and feedback, pause or complete them.
- Filter by status and by person.

<p>
  <a href="docs/screens/plans-web-full.webp"><img src="docs/screens/plans-web.webp" width="76%" alt="Development Plans on the web"></a>
  <a href="docs/screens/plans-mobile-full.webp"><img src="docs/screens/plans-mobile.webp" width="21%" alt="Development Plans on mobile"></a>
</p>

### Workspace

#### Overview

`/overview`: The start of the day: a quick check-in, the next conversation, your next step and someone to meet.

- Managers also see plans that have gone quiet and the availability of their team.

<p>
  <a href="docs/screens/overview-web-full.webp"><img src="docs/screens/overview-web.webp" width="76%" alt="Overview on the web"></a>
  <a href="docs/screens/overview-mobile-full.webp"><img src="docs/screens/overview-mobile.webp" width="21%" alt="Overview on mobile"></a>
</p>

#### Organization

`/organization`: Who the company is: mission, vision, values, departments and leadership.

- In the People & Culture experience, the organization and its values can be edited.
- **Where our values meet yours** links company values to the personal values people share.

<p>
  <a href="docs/screens/organization-web-full.webp"><img src="docs/screens/organization-web.webp" width="76%" alt="Organization on the web"></a>
  <a href="docs/screens/organization-mobile-full.webp"><img src="docs/screens/organization-mobile.webp" width="21%" alt="Organization on mobile"></a>
</p>

#### Settings

`/settings`: Profile, privacy, notifications, account, organization and preferences.

- Set the visibility of each section, or make everything private at once.
- **Account → Restore demo data** returns to the original content.

<p>
  <a href="docs/screens/settings-web-full.webp"><img src="docs/screens/settings-web.webp" width="76%" alt="Settings on the web"></a>
  <a href="docs/screens/settings-mobile-full.webp"><img src="docs/screens/settings-mobile.webp" width="21%" alt="Settings on mobile"></a>
</p>

### Dark mode

The first visit follows the system theme; a manual choice is remembered. Dark mode has its own colour tokens instead of inverted colours.

<p>
  <a href="docs/screens/profile-dark-web-full.webp"><img src="docs/screens/profile-dark-web.webp" width="76%" alt="Dark mode on the web"></a>
  <a href="docs/screens/profile-dark-mobile-full.webp"><img src="docs/screens/profile-dark-mobile.webp" width="21%" alt="Dark mode on mobile"></a>
</p>

## Structure

| Folder | Role |
| --- | --- |
| `src/types` | Domain model |
| `src/mocks` | Demo people, activity and catalogs, in three languages |
| `src/services` | Storage, privacy rules, aggregation, matching, audio, migration of saved data |
| `src/contexts` | Preferences, data and session, toasts |
| `src/locales` | Interface text in English, Portuguese and Spanish (checked by TypeScript) |
| `docs/screens` | Screenshots used in this file |
| `src/components`, `src/pages`, `src/styles` | Design system, screens and theme tokens |

## Privacy model

Each profile section is Private, Shared (team and manager), Organization or Management. Moods, notes and voice are private by default. Feelings are only aggregated for groups of 5 or more people who opted in. **These permissions are simulated in the browser and are not production security.**

## Portraits

Stock photos, mostly from Unsplash, cut out and cropped. Each person has three files in `src/assets/portraits`: `<id>.webp` (figure for the profile header), `<id>-bust.webp` (cards) and `<id>-face.webp` (avatars). Sources are listed in [CREDITS.md](src/assets/portraits/CREDITS.md). The people pictured are not related to the fictional profiles.
