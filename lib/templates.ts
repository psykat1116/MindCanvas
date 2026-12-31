export interface Template {
  title: string;
  icon: string;
  content: string;
}

const list = (...items: string[]) =>
  `<ul>${items.map((item) => `<li><p>${item}</p></li>`).join("")}</ul>`;

export const TEMPLATES: Template[] = [
  {
    title: "Meeting notes",
    icon: "🗒️",
    content: `<h2>Who's here</h2>${list("")}<h2>What we discussed</h2>${list("")}<h2>Decisions</h2>${list("")}<h2>Next steps</h2>${list("Who does what, by when")}`,
  },
  {
    title: "Weekly plan",
    icon: "🗓️",
    content: `<h2>This week matters if</h2><p></p><h2>Must do</h2>${list("", "", "")}<h2>If there's time</h2>${list("")}<h2>Looking back</h2><p>What went well, and what to change next week.</p>`,
  },
  {
    title: "Project brief",
    icon: "🧭",
    content: `<h2>The problem</h2><p></p><h2>What done looks like</h2>${list("")}<h2>Not doing</h2>${list("")}<h2>Milestones</h2>${list("")}<h2>Open questions</h2>${list("")}`,
  },
  {
    title: "Reading list",
    icon: "📚",
    content: `<h2>Reading now</h2>${list("")}<h2>Up next</h2>${list("")}<h2>Finished</h2>${list("Title, and one line worth remembering")}`,
  },
];
