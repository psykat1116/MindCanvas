import StartButton from "@/components/marketing/StartButton";

const Heading = () => (
  <section className="mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
    <h1 className="animate-rise text-balance text-[2.75rem] font-medium leading-[1.05] tracking-[-0.04em] sm:text-6xl md:text-7xl">
      A quiet place for everything on your mind
    </h1>
    <p className="animate-rise [animation-delay:100ms] mt-6 max-w-[52ch] text-pretty text-lg leading-relaxed text-muted-foreground">
      Keep your notes, plans and documents together in one clean workspace, and
      think without the clutter.
    </p>
    <div className="mt-9 animate-rise [animation-delay:200ms]">
      <StartButton />
    </div>
  </section>
);

export default Heading;
