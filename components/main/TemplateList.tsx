"use client";
import { TEMPLATES } from "@/lib/templates";
import { usePageActions } from "@/hooks/usePageActions";

const TemplateList = () => {
  const { create } = usePageActions();

  return (
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {TEMPLATES.map((template) => (
        <li key={template.title}>
          <button
            type="button"
            onClick={() => create({ template })}
            className="flex h-12 w-full items-center gap-2.5 rounded-lg border px-3 text-left text-sm outline-hidden transition-colors hover:border-foreground/25 hover:bg-foreground/[0.03] focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span aria-hidden="true">{template.icon}</span>
            <span className="truncate">{template.title}</span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default TemplateList;
