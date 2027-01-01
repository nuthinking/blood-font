"use client";

import { useState } from "react";
import { Ink } from "@/components/ink";
import { COLOURS, INK, LEVELS, type Level } from "@/lib/site";

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly { id: T; name: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <fieldset className="flex items-center gap-3">
      <legend className="sr-only">{legend}</legend>
      <span
        aria-hidden="true"
        className="font-mono text-ash text-xs uppercase tracking-widest"
      >
        {legend}
      </span>
      <div className="flex rounded-full border border-seam p-1">
        {options.map((option) => (
          <label
            key={option.id}
            className="cursor-pointer rounded-full px-3 py-1.5 font-mono text-ash text-xs has-checked:bg-bone has-checked:text-night has-focus-visible:outline-2 has-focus-visible:outline-blood"
          >
            <input
              type="radio"
              name={legend}
              className="sr-only"
              checked={value === option.id}
              onChange={() => onChange(option.id)}
            />
            {option.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Tester() {
  const [text, setText] = useState("Stupidly fast");
  const [size, setSize] = useState(150);
  const [level, setLevel] = useState<Exclude<Level, "auto">>("grains");
  const [colour, setColour] = useState<string>(INK);
  return (
    <div>
      <label className="block">
        <span className="font-mono text-ash text-xs uppercase tracking-widest">
          Your text
        </span>
        <input
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, 40))}
          spellCheck={false}
          className="mt-2 w-full rounded-lg border border-seam bg-soot px-4 py-3 font-mono text-bone text-lg outline-none focus-visible:border-blood"
        />
      </label>
      <div
        className={`mt-4 flex min-h-72 items-center overflow-hidden rounded-xl border border-seam px-6 py-10 sm:px-10 bg-soot`}
      >
        <Ink
          text={text || " "}
          level={level}
          colour={colour}
          className="max-w-full break-words"
          style={{ fontSize: `clamp(48px, 14vw, ${size}px)` }}
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4">
        <label className="flex items-center gap-3">
          <span className="font-mono text-ash text-xs uppercase tracking-widest">
            Size
          </span>
          <input
            type="range"
            min={60}
            max={260}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            className="w-44 accent-blood"
          />
          <span className="w-12 font-mono text-ash text-xs tabular-nums">
            {size}px
          </span>
        </label>
        <Choice
          legend="Level"
          options={LEVELS}
          value={level}
          onChange={setLevel}
        />
        <fieldset className="flex items-center gap-3">
          <legend className="sr-only">Colour</legend>
          <span
            aria-hidden="true"
            className="font-mono text-ash text-xs uppercase tracking-widest"
          >
            Colour
          </span>
          <div className="flex items-center gap-2">
            {COLOURS.map((option) => (
              <label
                key={option.id}
                title={option.name}
                className="size-7 cursor-pointer rounded-full border border-seam has-checked:ring-2 has-checked:ring-bone has-focus-visible:outline-2 has-focus-visible:outline-blood"
                style={{ background: option.id }}
              >
                <input
                  type="radio"
                  name="Colour"
                  className="sr-only"
                  checked={colour === option.id}
                  onChange={() => setColour(option.id)}
                />
                <span className="sr-only">{option.name}</span>
              </label>
            ))}
            <label>
              <span className="sr-only">Custom colour</span>
              <input
                type="color"
                value={colour}
                onChange={(event) => setColour(event.target.value)}
                className="size-7 cursor-pointer rounded border border-seam bg-transparent"
              />
            </label>
          </div>
        </fieldset>
      </div>
    </div>
  );
}
