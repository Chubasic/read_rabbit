import type { ComponentChildren } from "preact";

type ToolbarProps = {
  children: ComponentChildren;
};

export default function Toolbar({ children }: ToolbarProps) {
  return (
    <div className="flex items-center justify-between rounded-4xl p-2 m-4 backdrop-blur-2xl dark:bg-surface-dark/45 light:bg-surface-dark/15 border-stone-300 border shadow-[inset_2px_1px_6px_var(--accent)]">
      {children}
    </div>
  );
}
