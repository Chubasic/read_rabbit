import type { FunctionComponent } from "preact";
import { useEffect } from "preact/hooks";
import Button from "../../../components/Button.tsx";

export type LanguageOption = {
  code: string;
  label: string;
};

type LanguageSelectorProps = {
  currentLanguage: string;
  languages: LanguageOption[];
  onSelect: (code: string) => void;
  onClose: () => void;
};

const LanguageSelector: FunctionComponent<LanguageSelectorProps> = ({
  currentLanguage,
  languages,
  onSelect,
  onClose,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      class="fixed inset-0 z-1 flex items-center justify-center  backdrop-blur-3xl dark:bg-surface-dark/80 light:bg-surface-dark/25"
      onClick={onClose}
    >
      <div
        class="flex flex-col gap-2 rounded-2xl bg-background-light dark:bg-background-dark p-6 border border-stone-300 shadow-[inset_2px_1px_6px_var(--accent)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p class="text-base font-extrabold mb-2">Book language</p>
        {languages.map((lang) => (
          <Button
            key={lang.code}
            className={lang.code === currentLanguage ? "border-(--accent)" : ""}
            onClick={() => onSelect(lang.code)}
          >
            {lang.label}
            {lang.code === currentLanguage ? " (current)" : ""}
          </Button>
        ))}
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </div>
  );
};

export default LanguageSelector;
