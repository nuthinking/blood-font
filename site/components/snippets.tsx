"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { SNIPPETS } from "@/lib/site";

type Name = keyof typeof SNIPPETS;
const names = Object.keys(SNIPPETS) as Name[];

export function Snippets() {
  const [name, setName] = useState<Name>("HTML");
  return (
    <div className="overflow-hidden rounded-xl border border-seam bg-soot">
      <div className="flex items-center justify-between border-seam border-b px-3 py-2">
        <div role="tablist" aria-label="Framework" className="flex gap-1">
          {names.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={item === name}
              onClick={() => setName(item)}
              className="rounded-md px-3 py-1.5 font-mono text-ash text-xs aria-selected:bg-night aria-selected:text-bone"
            >
              {item}
            </button>
          ))}
        </div>
        <CopyButton
          text={SNIPPETS[name]}
          className="rounded-md border border-seam px-3 py-1.5 font-mono text-bone text-xs hover:border-blood"
        />
      </div>
      <pre
        role="tabpanel"
        className="overflow-x-auto p-5 font-mono text-[13px] text-bone leading-relaxed"
      >
        <code>{SNIPPETS[name]}</code>
      </pre>
    </div>
  );
}
