import { Link } from "react-router-dom";
import BrandMark from "./BrandMark";

export default function AppNavbar({ children }) {
  return (
    <nav
      aria-label="Main navigation"
      className="mx-auto flex h-16 w-full max-w-page items-center justify-between gap-2 border-b border-[#d6d6ca] text-[#20392e] md:h-20"
    >
      <Link
        to="/"
        aria-label="StorageApp home"
        className="inline-flex shrink-0 items-center gap-2.5 font-[Georgia,serif] text-[clamp(1.25rem,2vw,1.6rem)] leading-normal font-semibold tracking-[-.065em]"
      >
        <BrandMark /> StorageApp
      </Link>
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">{children}</div>
    </nav>
  );
}
