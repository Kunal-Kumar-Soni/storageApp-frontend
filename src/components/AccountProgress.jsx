import { FiLayers } from "react-icons/fi";

export function InlineAccountProgress({ children }) {
  return (
    <span role="status" className="inline-flex items-center gap-1.5 align-middle">
      <span
        aria-hidden="true"
        className="size-3 rounded-full border-[1.5px] border-white/35 border-t-[#f5dfa9] motion-safe:animate-spin"
      />
      {children}
    </span>
  );
}

export default function AccountProgress({ label }) {
  return (
    <div
      role="status"
      aria-atomic="true"
      className="w-full motion-safe:transition-opacity motion-safe:delay-150 motion-safe:duration-200 motion-safe:starting:opacity-0"
    >
      <div aria-hidden="true" className="relative isolate mb-7 h-16 w-21">
        <span className="absolute inset-x-1 bottom-1 h-12 -rotate-6 rounded-md bg-[#345644] before:absolute before:-top-1.5 before:left-0 before:h-3 before:w-7 before:rounded-t-md before:bg-inherit" />
        <span className="absolute inset-x-2 bottom-3 h-10 rotate-3 rounded-sm border border-[#c6b793] bg-[#ede2c6]" />
        <span className="absolute inset-x-1.5 bottom-2 h-10 -rotate-3 rounded-sm border border-[#d8cbb0] bg-[#fffaf0]" />
        <span className="absolute inset-x-0 bottom-0 grid h-10 place-items-center rounded-[3px_3px_7px_7px] border border-[#45604c] bg-linear-to-br from-[#365c48] to-[#1c3c30] text-[#e5cf94] shadow-[0_5px_9px_-5px_#293e31aa]">
          <FiLayers className="size-5" strokeWidth={1.4} />
        </span>
      </div>
      <p className="text-balance font-[Georgia,serif] text-[clamp(1.9rem,3.1vw,2.75rem)] leading-[1.08] tracking-[-.045em] text-[#183d32]">
        {label}
      </p>
      <div aria-hidden="true" className="mt-6 h-0.5 w-36 overflow-hidden rounded-full bg-[#dcd9c9]">
        <span className="block h-full w-1/3 rounded-full bg-[#9e804b] motion-safe:animate-loading-sweep" />
      </div>
    </div>
  );
}
