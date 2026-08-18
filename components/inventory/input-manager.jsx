// components/InputManager.jsx
"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  IconPlus,
  IconX,
  IconRuler2,
  IconCategory,
  IconPalette,
  IconBuildingStore,
  IconTruck,
  IconDroplet,
  IconPill,
  IconLoader2,
} from "@tabler/icons-react";
import { useInputs } from "@/lib/inputLib";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Exported so the Inputs sidebar (inputs-catalog-shared.jsx) can build its
// folder tree and tags from this exact same list — one source of truth for
// "what sections does this page have".
export const SECTIONS = [
  {
    key: "units",
    title: "Units",
    description: "Measurement units used when quantities are recorded.",
    icon: IconRuler2,
  },
  {
    key: "categories",
    title: "Categories",
    description: "Product types available when classifying an item.",
    icon: IconCategory,
  },
  {
    key: "colors",
    title: "Colors",
    description: "Frame colors offered when adding a product.",
    icon: IconPalette,
  },
  {
    key: "brands",
    title: "Brands",
    description: "Manufacturers in your catalog.",
    icon: IconBuildingStore,
  },
  {
    key: "suppliers",
    title: "Suppliers",
    description: "Vendors you purchase stock from.",
    icon: IconTruck,
  },
  {
    key: "coatings",
    title: "Coatings",
    description: "Lens treatments available when adding a product.",
    icon: IconDroplet,
  },
  {
    key: "forms",
    title: "Forms",
    description: "Dosage forms offered when registering a medication batch — tablet, capsule, syrup, drops…",
    icon: IconPill,
  },
];

function AddChipForm({ label, placeholder, onAdd }) {
  const [value, setValue] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const inputRef = React.useRef(null);

  const handleAdd = async () => {
    const trimmed = value.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    const { didSucceed } = await onAdd(trimmed);
    setSubmitting(false);
    if (didSucceed) {
      setValue("");
      inputRef.current?.focus();
      toast.success(`Added "${trimmed}" successfully`);
    } else {
      toast.error(`Couldn't save "${trimmed}" — try again.`);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Input
        ref={inputRef}
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAdd())}
        disabled={submitting}
        className="h-9 flex-1 rounded-lg border-primary/40 bg-transparent px-3 shadow-none focus-visible:border-primary focus-visible:ring-0"
      />
      <button
        onClick={handleAdd}
        disabled={!value.trim() || submitting}
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-30"
        title={`Add ${label.toLowerCase()}`}
      >
        {submitting ? (
          <IconLoader2 className="size-4 animate-spin" />
        ) : (
          <IconPlus className="size-4" />
        )}
      </button>
    </div>
  );
}

function Chip({ children, onRemove }) {
  const [removing, setRemoving] = React.useState(false);

  const handleRemove = async () => {
    if (removing) return;
    setRemoving(true);
    const { didSucceed } = await onRemove();
    if (!didSucceed) {
      setRemoving(false);
      toast.error(`Couldn't remove "${children}" — try again.`);
    } else {
      toast.success(`Removed "${children}" successfully`);
    }
  };

  return (
    <div className="group flex items-center gap-1.5 rounded-full border border-primary/25 bg-card py-1 pr-1 pl-3 text-sm text-foreground/80 transition-colors hover:border-primary/60">
      <span>{children}</span>
      <button
        onClick={handleRemove}
        disabled={removing}
        className="flex size-5 items-center justify-center rounded-full text-muted-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
        title={`Remove ${children}`}
      >
        {removing ? (
          <IconLoader2 className="size-3 animate-spin" />
        ) : (
          <IconX className="size-3" />
        )}
      </button>
    </div>
  );
}

function SectionCard({ section, count, active, onSelect }) {
  const Icon = section.icon;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border bg-card px-3.5 py-3 text-left transition-colors",
        active
          ? "border-primary shadow-sm"
          : "border-border/70 hover:border-border hover:bg-accent/40"
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0",
          active ? "text-primary" : "text-muted-foreground/70"
        )}
        strokeWidth={1.75}
      />
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-medium tracking-tight">{section.title}</span>
        <span className="truncate text-xs text-muted-foreground">
          {count} {count === 1 ? "value" : "values"}
        </span>
      </span>
    </button>
  );
}

export function InputManager() {
  const { groups, loading, addItem, removeItem } = useInputs();
  const router = useRouter();
  const searchParams = useSearchParams();

  // The active section lives in the URL (?section=units) rather than local
  // state, so a link from the Inputs sidebar — or a bookmark, or the back
  // button — lands directly on that section instead of always opening the
  // first one.
  const sectionParam = searchParams.get("section");
  const activeKey = SECTIONS.some((s) => s.key === sectionParam) ? sectionParam : SECTIONS[0].key;
  const setActiveKey = (key) => {
    router.push(`/shop/inputs?section=${key}`, { scroll: false });
  };

  const active = SECTIONS.find((s) => s.key === activeKey) ?? SECTIONS[0];
  const items = groups[active.key] ?? [];
  const ActiveIcon = active.icon;

  // Show a loading state while data is being fetched
  const allEmpty = React.useMemo(() => {
    return Object.values(groups).every(items => items.length === 0);
  }, [groups]);

  if (loading && allEmpty) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="flex flex-col items-center gap-3">
          <IconLoader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading master data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid overflow-hidden rounded-2xl border bg-card lg:grid-cols-[minmax(220px,280px)_1fr]">
      {/* Category rail */}
      <div
        className="flex flex-col gap-2 border-b p-4 lg:border-r lg:border-b-0"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in oklab, var(--border) 100%, transparent) 1px, transparent 1px)",
          backgroundSize: "12px 12px",
        }}
      >
        {SECTIONS.map((section) => (
          <SectionCard
            key={section.key}
            section={section}
            count={(groups[section.key] ?? []).length}
            active={section.key === activeKey}
            onSelect={() => setActiveKey(section.key)}
          />
        ))}
      </div>

      {/* Editor for the selected category */}
      <div className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <ActiveIcon className="size-4 text-primary" strokeWidth={1.75} />
            <h2 className="text-sm font-medium tracking-tight">{active.title}</h2>
          </div>
          <p className="text-sm text-muted-foreground">{active.description}</p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-muted-foreground">
            Add {active.title.toLowerCase()}
          </label>
          <div className="max-w-md">
            <AddChipForm
              key={active.key}
              label={active.title}
              placeholder={`Type a ${active.title.toLowerCase().replace(/s$/, "")} and press Enter`}
              onAdd={(value) => addItem(active.key, value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Current values
          </span>
          {items.length ? (
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => (
                <Chip
                  key={item.id}
                  onRemove={() => removeItem(active.key, item.id)}
                >
                  {item.value}
                </Chip>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground/50">Nothing added yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}