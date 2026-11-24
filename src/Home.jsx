import { Link } from "react-router-dom";
import {
  FiArrowDown,
  FiArrowUpRight,
  FiFolder,
  FiHardDrive,
  FiUpload,
  FiUser,
} from "react-icons/fi";
import HomeWorkspaceTour from "./components/HomeWorkspaceTour";
import HomeQuestions from "./components/HomeQuestions";
import { PLAN_CATALOG } from "./data/planCatalog";
import AppNavbar from "./components/AppNavbar";
import BrandMark from "./components/BrandMark";
import useCurrentUser from "./hooks/useCurrentUser";

const features = [
  {
    glyph: <FiUpload />,
    name: "Bring your files",
    copy: "Upload documents, images, and project archives to your personal drive.",
  },
  {
    glyph: <FiFolder />,
    name: "Give them a home",
    copy: "Create folders, rename files, and arrange your workspace to suit each project.",
  },
  {
    glyph: <FiHardDrive />,
    name: "Make room for more",
    copy: "See how much space you’ve used and choose a larger plan as your collection grows.",
  },
];

const contentWidth = "mx-auto max-w-page";
const primaryAction =
  "flex items-center gap-4 rounded-[5px] bg-[#f7ecd2] px-[1.15rem] py-[.95rem] text-[#253b30] hover:bg-white";

export default function Home() {
  const { user } = useCurrentUser();
  const destination = user ? "/dashboard" : "/register";

  return (
    <div
      id="top"
      className="min-h-screen bg-[#f7f4eb] px-page-gutter font-[system-ui,sans-serif] text-[#20392e]"
    >
      <AppNavbar>
        <div className="flex items-center gap-2 text-[.88rem] font-[550] underline-offset-4 max-[360px]:gap-1 sm:gap-[clamp(15px,2.5vw,38px)]">
          <a className="hover:underline [@media(max-width:460px)]:hidden" href="#workspace">
            Features
          </a>
          <a className="hidden hover:underline md:inline" href="#questions">
            FAQ
          </a>
          <Link className="hover:underline" to="/dashboard/plans">
            Plans
          </Link>
          <Link
            className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm text-[.88rem] font-semibold whitespace-nowrap text-[#20392e] max-[360px]:pl-1"
            to={user ? "/dashboard" : "/login"}
          >
            <span className="grid size-8 place-items-center rounded-lg border border-[#ced4c4] bg-[#e9ecdf] text-[#355340] transition-colors group-hover:border-[#a1b19b] group-hover:bg-[#dce4d5] max-[360px]:hidden">
              <FiUser className="size-4" aria-hidden="true" />
            </span>
            My account
          </Link>
        </div>
      </AppNavbar>
      <main className={contentWidth}>
        <section
          className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] overflow-hidden rounded-[10px] bg-[#18362d] [@media(max-width:760px)]:grid-cols-1"
          aria-labelledby="cover-title"
        >
          <div className="relative isolate @container flex min-w-0 flex-col items-start justify-center bg-[radial-gradient(ellipse_at_0%_10%,#335544,transparent_72%)] px-[clamp(2rem,4vw,3.75rem)] py-[clamp(3rem,5vw,4.5rem)] text-[#fff8e9] after:absolute after:inset-x-0 after:bottom-0 after:h-3.5 after:bg-[repeating-linear-gradient(115deg,transparent_0_5px,#b0be983d_5px_6px)] [@media(max-width:760px)]:px-[clamp(1.5rem,6vw,3rem)] [@media(max-width:760px)]:pt-[2.8rem] [@media(max-width:760px)]:pb-[3.1rem]">
            <h1
              className="font-[Georgia,serif] text-[clamp(2.5rem,20cqw,5.75rem)] leading-[.98] font-normal tracking-[-.068em]"
              id="cover-title"
            >
              A place for
              <br />
              <em className="text-[#e6d6a7]">your files.</em>
            </h1>
            <p className="mt-[1.65rem] max-w-[35ch] text-[clamp(.98rem,1.15vw,1.15rem)] leading-[1.65] text-[#d6dfd4]">
              Collect your documents, images, and projects in a personal drive that’s easy to keep
              in order.
            </p>
            <div className="mt-[2.2rem] flex flex-wrap items-center gap-6 text-[.89rem] font-semibold [@media(max-width:460px)]:gap-4">
              <Link className={primaryAction} to={destination}>
                Open workspace <FiArrowUpRight />
              </Link>
              <Link className="border-b border-[#9ba898] py-0.75" to="/dashboard/plans">
                View plans
              </Link>
            </div>
          </div>
          <div className="relative min-w-0 [@media(max-width:760px)]:aspect-[1.65]">
            <img
              className="absolute inset-0 size-full object-cover [@media(max-width:760px)]:object-[center_53%]"
              src="/archive-folio.webp"
              width="1100"
              height="1100"
              fetchPriority="high"
              alt="Forest-green accordion folder holding a collection of tabbed paper files"
            />
          </div>
        </section>
        <section
          className="scroll-mt-5 py-[clamp(42px,5.5vw,84px)]"
          id="workspace"
          aria-labelledby="workspace-title"
        >
          <div className="flex items-center justify-between border-b border-[#aab1a2] pb-[1.2rem]">
            <h2
              className="font-[Georgia,serif] text-[clamp(2rem,3.1vw,3.35rem)] leading-[1.1] font-normal tracking-[-.055em]"
              id="workspace-title"
            >
              Inside the workspace
            </h2>
            <FiArrowDown className="text-[1.25rem]" aria-hidden="true" />
          </div>
          <div className="mt-[1.8rem] grid grid-cols-[repeat(3,1fr)] [@media(max-width:760px)]:mt-0 [@media(max-width:760px)]:grid-cols-1">
            {features.map(({ glyph, name, copy }) => (
              <article
                key={name}
                className="flex gap-[1.05rem] border-[#c9cabc] px-[clamp(15px,2.4vw,42px)] first:pl-0 not-first:border-l [@media(max-width:760px)]:border-[#d8d9cc] [@media(max-width:760px)]:px-0 [@media(max-width:760px)]:py-[1.3rem] [@media(max-width:760px)]:not-first:border-t [@media(max-width:760px)]:not-first:border-l-0"
              >
                <span className="mt-[.3em] flex-none text-[22px] text-[#7e683b]" aria-hidden="true">
                  {glyph}
                </span>
                <div>
                  <h3 className="font-[Georgia,serif] text-[clamp(1.35rem,1.7vw,1.8rem)] leading-[normal] font-normal tracking-[-.045em]">
                    {name}
                  </h3>
                  <p className="mt-[.6rem] max-w-[38ch] text-[.91rem] leading-[1.65] text-[#515f54]">
                    {copy}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <HomeWorkspaceTour />

        <section
          aria-labelledby="storage-options"
          className="my-[clamp(3.5rem,7vw,7rem)] overflow-hidden rounded-xl bg-[#213f33] text-[#f9f5e9]"
        >
          <div className="grid items-center gap-10 p-[clamp(1.5rem,4.5vw,4.8rem)] lg:grid-cols-[.9fr_1.1fr]">
            <div>
              <h2
                id="storage-options"
                className="max-w-[12ch] font-[Georgia,serif] text-[clamp(2.5rem,4.2vw,4.5rem)] leading-[1.03] tracking-[-.055em]"
              >
                Start with <em className="whitespace-nowrap text-[#e9d5a4]">1 GB.</em>
              </h2>
              <p className="mt-5 max-w-[38ch] leading-7 text-[#d4e0d4]">
                Your account comes with space for your first folders and files. Keep an eye on usage
                in your drive and choose a larger plan when you need it.
              </p>
              <Link
                to="/dashboard/plans"
                className="mt-7 inline-flex items-center gap-3 border-b border-[#bfcaaf] pb-1 text-sm font-semibold text-[#fff1cf] hover:text-white"
              >
                Compare storage plans <FiArrowUpRight aria-hidden="true" />
              </Link>
            </div>
            <dl className="divide-y divide-[#617467] border-y border-[#617467]">
              {PLAN_CATALOG.monthly.map((plan) => (
                <div
                  key={plan.name}
                  className="flex items-baseline justify-between gap-4 py-4 sm:py-5"
                >
                  <dt className="flex items-center gap-3 text-sm font-medium">
                    <FiHardDrive className="size-4 text-[#d5c69b]" aria-hidden="true" /> {plan.name}
                  </dt>
                  <dd className="font-[Georgia,serif] text-[clamp(2rem,3.1vw,3.2rem)] leading-none tracking-[-.055em]">
                    {plan.storage}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <HomeQuestions />
      </main>
      <footer
        className={`${contentWidth} text-center gap-x-4 gap-y-2 border-t border-[#c7cabc] py-4 text-[#20392e] sm:py-6`}
      >
        <small className="ml-auto  text-xs leading-5 text-[#586459]">
          © {new Date().getFullYear()} StorageApp. All rights reserved.
        </small>
      </footer>
    </div>
  );
}
