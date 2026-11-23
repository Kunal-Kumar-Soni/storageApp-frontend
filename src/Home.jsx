import { Link } from "react-router-dom";
import { FiArrowDown, FiArrowUpRight, FiFolder, FiHardDrive, FiUpload } from "react-icons/fi";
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

const contentWidth = "mx-auto max-w-[1440px]";
const primaryAction =
  "flex items-center gap-4 rounded-[5px] bg-[#f7ecd2] px-[1.15rem] py-[.95rem] text-[#253b30] hover:bg-white";

export default function Home() {
  const { user, isLoading } = useCurrentUser();
  const destination = user ? "/drive" : "/register";

  return (
    <div className="min-h-screen bg-[#f7f4eb] px-[clamp(1rem,4.6vw,5.5rem)] font-[system-ui,sans-serif] text-[#20392e]">
      <header
        className={`${contentWidth} flex items-center justify-between py-[clamp(18px,2.2vw,32px)]`}
      >
        <Link
          to="/"
          aria-label="StorageApp home"
          className="font-[Georgia,serif] text-[clamp(1.25rem,2vw,1.6rem)] leading-[normal] font-semibold tracking-[-.065em] flex items-center gap-2.5 [@media(max-width:460px)]:text-[1.35rem]"
        >
          <BrandMark />
          StorageApp
        </Link>
        <nav
          className="flex items-center gap-[clamp(15px,2.5vw,38px)] text-[.88rem] font-[550] [&_a:hover]:underline [&_a:hover]:underline-offset-4"
          aria-label="Main navigation"
        >
          <a className="[@media(max-width:460px)]:hidden" href="#workspace">
            Features
          </a>
          <Link to="/plans">Plans</Link>
          {isLoading ? (
            <span role="status">Loading…</span>
          ) : (
            <Link
              className="flex items-center gap-[.65em] rounded-[5px] border border-[#a5ada0] px-[1.1em] py-[.7em]"
              to={user ? "/drive" : "/login"}
            >
              {user ? "My drive" : "Log in"} <FiArrowUpRight />
            </Link>
          )}
        </nav>
      </header>
      <main className={contentWidth}>
        <section
          className="grid grid-cols-[1.05fr_1fr] overflow-hidden rounded-[10px] bg-[#18362d] [@media(max-width:760px)]:grid-cols-1"
          aria-labelledby="cover-title"
        >
          <div className="relative isolate flex flex-col items-start justify-center bg-[radial-gradient(ellipse_at_0%_10%,#335544,transparent_72%)] p-[clamp(42px,5.2vw,86px)] text-[#fff8e9] after:absolute after:inset-x-0 after:bottom-0 after:h-3.5 after:bg-[repeating-linear-gradient(115deg,transparent_0_5px,#b0be983d_5px_6px)] [@media(max-width:760px)]:px-[clamp(1.5rem,6vw,3rem)] [@media(max-width:760px)]:pt-[2.8rem] [@media(max-width:760px)]:pb-[3.1rem]">
            <h1
              className="font-[Georgia,serif] text-[clamp(3.8rem,6.8vw,7.65rem)] leading-[.98] font-normal tracking-[-.068em]"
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
              {isLoading ? (
                <span className={primaryAction} role="status">
                  Loading your drive…
                </span>
              ) : (
                <Link className={primaryAction} to={destination}>
                  {user ? "Open my drive" : "Create an account"} <FiArrowUpRight />
                </Link>
              )}
              <Link className="border-b border-[#9ba898] py-0.75" to="/plans">
                View plans
              </Link>
            </div>
          </div>
          <div className="relative aspect-[1.15] min-h-full [@media(max-width:760px)]:aspect-[1.65]">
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
      </main>
      <footer
        className={`${contentWidth} flex items-center justify-between border-t border-[#cccec1] py-5 text-[.8rem] text-[#556055]`}
      >
        <span>© {new Date().getFullYear()} StorageApp</span>
        <Link
          className="flex items-center gap-[.4rem] hover:underline hover:underline-offset-4"
          to="/plans"
        >
          Storage plans <FiArrowUpRight />
        </Link>
      </footer>
    </div>
  );
}
