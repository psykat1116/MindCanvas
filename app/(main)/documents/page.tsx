"use client";
import { PenLine } from "lucide-react";
import { useUser } from "@clerk/react";

import { getEditedAt } from "@/lib/pages";
import Illustration from "@/components/Illustration";
import { Button } from "@/components/ui/button";
import PageTable from "@/components/main/PageTable";
import ImportButton from "@/components/main/ImportButton";
import {
  PageTableSkeleton,
  RecentPagesSkeleton,
} from "@/components/main/HomeSkeleton";
import RecentPages from "@/components/main/RecentPages";
import TemplateList from "@/components/main/TemplateList";
import { usePageActions } from "@/hooks/usePageActions";

const RECENT_COUNT = 6;

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const Section = ({
  title,
  delay,
  children,
}: {
  title: string;
  /** In milliseconds, so the sections arrive from top to bottom. */
  delay: number;
  children: React.ReactNode;
}) => (
  <section
    className="mt-12 animate-rise"
    style={{ animationDelay: `${delay}ms` }}
  >
    <h2 className="mb-3 text-sm font-medium text-muted-foreground">{title}</h2>
    {children}
  </section>
);

const Page = () => {
  const { user } = useUser();
  const { pages, create } = usePageActions();

  const actions = (
    <div className="flex items-center gap-2">
      <ImportButton />
      <Button onClick={() => create()}>
        <PenLine className="mr-2 h-4 w-4" />
        New page
      </Button>
    </div>
  );

  if (pages?.length === 0) {
    return (
      <div className="mx-auto flex min-h-full max-w-3xl animate-rise flex-col items-center justify-center px-6 py-16 text-center">
        <Illustration name="Empty" className="h-auto w-80 max-w-full" />
        <h1 className="mt-6 text-2xl font-medium tracking-tight">
          Nothing here yet
        </h1>
        <p className="mb-7 mt-2 max-w-[40ch] text-muted-foreground">
          Start with one page. You can always tuck more inside it later.
        </p>
        {actions}
        <div className="mt-14 w-full">
          <p className="mb-3 text-sm text-muted-foreground">
            Or begin with a template
          </p>
          <TemplateList />
        </div>
      </div>
    );
  }

  const sorted = pages
    ? [...pages].sort((a, b) => getEditedAt(b) - getEditedAt(a))
    : undefined;

  return (
    <div className="mx-auto max-w-4xl px-6 pb-24 pt-20 md:pt-24">
      <div className="flex animate-rise flex-wrap items-end justify-between gap-6">
        <h1 className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
          {getGreeting()}
          {user?.firstName && `, ${user.firstName}`}
        </h1>
        {actions}
      </div>

      <Section title="Recently edited" delay={60}>
        {sorted ? (
          <RecentPages pages={sorted.slice(0, RECENT_COUNT)} />
        ) : (
          <RecentPagesSkeleton />
        )}
      </Section>

      <Section title="Start from a template" delay={120}>
        <TemplateList />
      </Section>

      <Section title="Your pages" delay={180}>
        {sorted ? (
          <PageTable pages={sorted} />
        ) : (
          <PageTableSkeleton />
        )}
      </Section>
    </div>
  );
};

export default Page;
