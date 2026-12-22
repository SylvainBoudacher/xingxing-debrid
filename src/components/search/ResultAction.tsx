import { Loader2, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";

const TONES = {
  neutral: {
    button: "bg-black/8 hover:bg-black/15 dark:bg-white/10 dark:hover:bg-white/20",
    icon: "text-zinc-600 dark:text-zinc-300",
  },
  primary: { button: "bg-indigo-600/80 hover:bg-indigo-500", icon: "text-white" },
};

interface ResultActionProps {
  icon: LucideIcon;
  label: string;
  tone: keyof typeof TONES;
  spinnerClass: string;
  busy: boolean;
  disabled: boolean;
  onClick: () => void;
}

/** Bouton rond d'une ligne de résultat, avec son libellé au survol. */
export function ResultAction({
  icon: Icon,
  label,
  tone,
  spinnerClass,
  busy,
  disabled,
  onClick,
}: ResultActionProps) {
  return (
    <div className="group relative">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onClick}
        disabled={disabled}
        className={`flex h-8 w-8 items-center justify-center rounded-full ${TONES[tone].button} disabled:opacity-40 disabled:cursor-not-allowed transition-colors`}
      >
        {busy ? (
          <Loader2 className={`h-4 w-4 ${spinnerClass} animate-spin`} />
        ) : (
          <Icon className={`h-4 w-4 ${TONES[tone].icon}`} />
        )}
      </motion.button>
      <span className="pointer-events-none absolute right-0 bottom-full mb-2 whitespace-nowrap rounded-lg bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 ring-1 ring-black/10 dark:ring-white/10 shadow-lg opacity-0 transition-opacity duration-150 delay-500 group-hover:opacity-100">
        {label}
      </span>
    </div>
  );
}
