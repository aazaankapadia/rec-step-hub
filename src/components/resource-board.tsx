"use client";

import { useState } from "react";
import { ClipboardList, FileText, Folder } from "lucide-react";
import { ExampleMark } from "@/components/chrome";
import { safeHttpUrl } from "@/lib/guards";
import type { Resource } from "@/lib/types";

export function ResourceBoard({ resources }: { resources: Resource[] }) {
  const categories = Array.from(new Set(resources.map((item) => item.category)));
  const [filter, setFilter] = useState<string | null>(null);
  const shown = filter === null ? resources : resources.filter((item) => item.category === filter);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <FilterButton active={filter === null} onClick={() => setFilter(null)} icon={<Folder className="h-3.5 w-3.5" />}>
          Everything
        </FilterButton>
        {categories.map((category) => (
          <FilterButton
            key={category}
            active={filter === category}
            onClick={() => setFilter(category)}
            icon={<ClipboardList className="h-3.5 w-3.5" />}
          >
            {category}
          </FilterButton>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="mt-8 border border-dashed border-border px-6 py-14 text-center text-sm text-muted">
          {filter === null ? "No resources have been added yet." : "Nothing in this category yet."}
        </p>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {shown.map((item) => {
            const href = safeHttpUrl(item.url);
            return (
              <article key={item.id} className="border border-border bg-card p-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-sage/10 text-sage">
                    <FileText className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{item.category}</span>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl tracking-tight">{item.title}</h2>
                  {item.isExample ? <ExampleMark /> : null}
                </div>
                {item.description ? <p className="mt-2 whitespace-pre-wrap text-[15px] leading-6 text-muted">{item.description}</p> : null}
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm font-medium text-ochre hover:underline">
                    Open document
                  </a>
                ) : (
                  <p className="mt-5 text-sm text-muted">No link has been added yet.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors ${
        active ? "bg-ink text-cream" : "border border-border bg-card text-ink hover:border-ochre hover:text-ochre"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}
