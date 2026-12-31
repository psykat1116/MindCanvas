import Illustration from "@/components/Illustration";
import Reveal from "@/components/Reveal";

const SCENES = [
  {
    name: "Documents",
    title: "Ideas arrive all at once.",
    text: "Catch them as they come. A new page is one click away, and it can hold text, lists, images and whatever else turns up.",
  },
  {
    name: "Reading",
    title: "They don't have to stay that way.",
    text: "Tuck pages inside other pages until everything has a place, then sit down and actually read what you wrote.",
  },
] as const;

const Story = () => (
  <section className="mx-auto grid max-w-6xl gap-16 px-6 py-28 md:grid-cols-2 md:gap-12 md:py-36">
    {SCENES.map(({ name, title, text }, i) => (
      <Reveal key={name} delay={i * 120}>
        <Illustration name={name} className="mb-8 h-auto w-full max-w-[380px]" />
        <h2 className="text-balance text-3xl font-medium tracking-[-0.03em]">
          {title}
        </h2>
        <p className="mt-3 max-w-[46ch] leading-relaxed text-muted-foreground">
          {text}
        </p>
      </Reveal>
    ))}
  </section>
);

export default Story;
