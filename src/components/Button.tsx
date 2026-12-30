import type { ComponentChildren, HTMLAttributes, Signalish } from "preact";

type ButtonProps = HTMLAttributes<HTMLButtonElement> & {
  type?: Signalish<"submit" | "reset" | "button" | undefined>;
  className?: string;
  onClick?: (e: Event) => void;
  disabled?: boolean
  children: ComponentChildren;
}

function Button({ type = "button", className, children: text, onClick, disabled, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled}
      class={`rounded-4xl px-6 py-3 m-2 font-extrabold text-center
            backdrop-blur-xl dark:bg-surface-dark/25 light:bg-surface-light/10
            shadow-[inset_2px_2px_10px_var(--accent)]
            transition-[transform,shadow] duration-200 cursor-pointer
            hover:border-(--accent)
            border-transparent
            border
            inline-flex items-center justify-center
            leading-none
            min-w-19.5
            min-h-13.5
            active:translate-y-1 ${className || ""}`}
      type={type}
      onClick={onClick}>
      {text}
    </button>
  );
}

export default Button;
