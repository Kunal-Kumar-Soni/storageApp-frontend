import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { AccountPage } from "./AccountLayout";

export default function NotFound() {
  return (
    <AccountPage>
      <title>Page not found · StorageApp</title>
      <main className="mx-auto grid max-w-5xl items-center gap-10 py-[clamp(3rem,10vw,9rem)] md:grid-cols-2 md:gap-16">
        <div aria-hidden="true" className="relative isolate grid min-h-48 place-items-center sm:min-h-72">
          <div className="absolute inset-x-[8%] inset-y-[10%] -z-10 -rotate-6 rounded-lg border border-[#bab098] bg-[#e6dcc4]" />
          <div className="relative w-[86%] rounded-[0_8px_8px_8px] bg-[#224436] px-6 py-6 text-center shadow-lg before:absolute before:bottom-full before:left-0 before:h-4 before:w-1/3 before:rounded-t-md before:bg-[#224436]">
            <span className="font-[Georgia,serif] text-[clamp(5rem,10vw,9rem)] leading-none tracking-[-.07em] text-[#f2e2bd]">404</span>
          </div>
        </div>
        <div>
          <h1 className="font-[Georgia,serif] text-[clamp(2.75rem,5vw,4.75rem)] leading-none tracking-[-.055em]">
            <span className="sr-only">404 — </span>Page not found.
          </h1>
          <p className="mt-5 max-w-sm leading-7 text-[#536458]">
            There’s no page at this address. Check the link or head back to StorageApp.
          </p>
          <Link to="/" className="mt-7 inline-flex items-center gap-3 rounded-md bg-[#183d32] px-5 py-3 text-sm font-semibold text-[#fff8e6] hover:bg-[#285943]">
            <FiArrowLeft aria-hidden="true" /> Back to home
          </Link>
        </div>
      </main>
    </AccountPage>
  );
}
