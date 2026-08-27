"use client";

import { useState } from "react";
import FeatureForm from "@/components/FeatureForm";
import FeatureMatrix from "@/components/FeatureMatrix";

type Tab = "form" | "matrix";

const TABS: { value: Tab; label: string }[] = [
  { value: "form", label: "Nueva feature" },
  { value: "matrix", label: "Matriz" },
];

export default function AppTabs() {
  const [tab, setTab] = useState<Tab>("form");

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        role="tablist"
        aria-label="Vistas del priorizador"
        className="flex gap-1 rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900"
      >
        {TABS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={tab === option.value}
            onClick={() => setTab(option.value)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              tab === option.value
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="flex w-full justify-center">
        {tab === "form" ? <FeatureForm /> : <FeatureMatrix />}
      </div>
    </div>
  );
}
