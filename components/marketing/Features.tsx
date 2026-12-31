import Reveal from "@/components/Reveal";

const FEATURES = [
  {
    title: "Pages within pages",
    text: "Nest as deep as you need. The sidebar keeps the whole tree within reach.",
  },
  {
    title: "Found in a keystroke",
    text: "Press Ctrl K or ⌘ K from any page and jump straight to the one you want.",
  },
  {
    title: "Shared when you say so",
    text: "Pages are private until you publish them. Then anyone with the link can read.",
  },
];

const Features = () => (
  <section className="mx-auto max-w-6xl px-6 pb-28 md:pb-36">
    <dl className="grid border-t md:grid-cols-3 md:gap-x-12">
      {FEATURES.map(({ title, text }, i) => (
        <Reveal
          key={title}
          delay={i * 90}
          className="border-b py-7 md:border-b-0"
        >
          <dt className="font-medium">{title}</dt>
          <dd className="mt-2 max-w-[38ch] leading-relaxed text-muted-foreground">
            {text}
          </dd>
        </Reveal>
      ))}
    </dl>
  </section>
);

export default Features;
