import { useEffect, useState } from "react";

export default function LoadingIndicator({
  label = "Loading",
  fullScreen = false,
  className = "",
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Fast requests can finish without briefly painting or announcing a loader.
    const timeout = window.setTimeout(() => setVisible(true), 220);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div className={`grid place-items-center ${fullScreen ? "min-h-72" : "py-8"} ${className}`}>
      <div
        role="status"
        aria-atomic="true"
        className={`flex items-center gap-4 transition-opacity duration-300 ease-out motion-reduce:transition-none ${visible ? "opacity-100" : "opacity-0"}`}
      >
        <span
          aria-hidden="true"
          className="relative isolate grid h-9 w-8 shrink-0 -rotate-6 place-content-center gap-1 rounded-xs border border-[#ac9b78] bg-[#f6efdd] before:absolute before:inset-0 before:-z-10 before:translate-x-1 before:-translate-y-1 before:rotate-12 before:rounded-xs before:border before:border-[#b8ae96] before:bg-[#fffaf0]"
        >
          <span className="h-px w-4 bg-[#927946]" />
          <span className="h-px w-3 bg-[#b7aa8a]" />
        </span>
        <div className="grid gap-2">
          <span aria-hidden={!visible} className="text-sm font-medium text-[#45594b]">
            {label}
          </span>
          <span
            aria-hidden="true"
            className="h-0.5 w-full overflow-hidden rounded-full bg-[#dddccd]"
          >
            <span className="block h-full w-1/3 rounded-full bg-[#947a45] motion-safe:animate-loading-sweep" />
          </span>
        </div>
      </div>
    </div>
  );
}
