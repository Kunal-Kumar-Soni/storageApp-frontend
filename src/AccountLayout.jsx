import { Link, useLocation, useNavigate } from "react-router-dom";
import { HiOutlineArrowLeft, HiOutlineArrowUpRight } from "react-icons/hi2";
import AppNavbar from "./components/AppNavbar";
import AccountProgress from "./components/AccountProgress";

const headerActions = {
  "/login": { to: "/register", label: "Create account" },
  "/register": { to: "/login", label: "Sign in" },
};

export function AccountPage({ children, hideAction = false }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const action = headerActions[pathname.replace(/\/+$/, "")];

  function goBack() {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/dashboard", { replace: true });
  }
  return (
    <div className="min-h-svh bg-[#f7f4eb] px-page-gutter pb-12 text-[#183d32] [@media(max-width:760px)]:pb-8">
      <AppNavbar>
        {!hideAction && action && (
          <Link
            to={action.to}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#b9c4b6] bg-[#edf1e7] py-1.5 pr-1.5 pl-4 text-sm font-semibold text-[#203f32] hover:border-[#738c79] hover:bg-[#e2e9dc]"
          >
            {action.label}
            <span className="grid size-7 place-items-center rounded-full bg-[#264c3c] text-[#f5ebd2]">
              <HiOutlineArrowUpRight aria-hidden="true" />
            </span>
          </Link>
        )}
        {!hideAction && !action && (
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-semibold text-[#294437] transition-colors hover:bg-[#e8eddf] focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <HiOutlineArrowLeft aria-hidden="true" className="size-4" />
            Back
          </button>
        )}
      </AppNavbar>
      {children}
    </div>
  );
}

function EnvelopeArtwork() {
  const eyelet =
    "absolute left-[45%] aspect-square w-1/10 rounded-full bg-[radial-gradient(circle,#4e391f_0_7%,#b89c65_9%_15%,#d6bc88_16%_20%,#745036_22%_56%,#855c3c_59%_65%,#5d4129_68%)] shadow-[0_2px_3px_#503a2566]";

  return (
    <div
      aria-hidden="true"
      className="relative isolate grid min-h-[clamp(33rem,70vh,51rem)] place-items-center overflow-hidden bg-[repeating-linear-gradient(0deg,transparent_0_2px,#071e1a14_2px_3px),radial-gradient(ellipse_at_20%_5%,#648674,transparent_70%),linear-gradient(130deg,#345748,#132e28_80%)] before:absolute before:inset-0 before:bg-[repeating-linear-gradient(145deg,transparent_0_6%,#071b1645_7%,transparent_12%)] before:opacity-70 before:blur-[6px] [@media(max-width:760px)]:h-[clamp(6.5rem,21vw,10rem)] [@media(max-width:760px)]:min-h-0"
    >
      <div className="relative aspect-[.77] w-[61%] max-w-108 transform-[rotate(-13deg)_skewY(1deg)] drop-shadow-[.8rem_1.1rem_.85rem_#06181280] [@media(max-width:760px)]:w-[37%] [@media(max-width:760px)]:max-w-48 [@media(max-width:760px)]:transform-[translateY(8%)_rotate(-65deg)]">
        <div className="absolute inset-[-3%_2%_6%_6%] rotate-[4deg] rounded-[3px] bg-[repeating-linear-gradient(0deg,#b6ac91_0_1px,#f7efd9_1px_3px)] shadow-[0_1px_3px_#3d321e55]" />
        <div className="absolute inset-0 rounded-[3px] bg-[#ceb481]" />
        <div className="absolute inset-[1px_0_0] rounded-[3px] bg-[linear-gradient(38deg,transparent_43%,#6e531e45_43.2%,transparent_43.6%),linear-gradient(-38deg,transparent_43%,#6e531e35_43.2%,transparent_43.6%),repeating-linear-gradient(8deg,transparent_0_2px,#6b552810_2px_3px),linear-gradient(115deg,#dfc998,#c5a974_85%)]" />
        <div className="absolute inset-[0_0_62%] rounded-[3px] bg-[linear-gradient(145deg,#f0dbae,#d0b580)] [clip-path:polygon(0_0,100%_0,100%_52%,55%_98%,47%_98%,0_52%)]" />
        <div className="absolute top-[26%] left-[47.5%] h-[27%] w-[5%] skew-x-[-5deg] border-x-2 border-[#ece0bd] drop-shadow-[1px_1px_1px_#59482f]" />
        <div className={`${eyelet} top-[23%]`} />
        <div className={`${eyelet} top-[49%]`} />
      </div>
    </div>
  );
}

export default function AccountLayout({ title, children, loadingLabel }) {
  return (
    <AccountPage hideAction={Boolean(loadingLabel)}>
      <main className="mx-auto grid max-w-page grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] pt-[clamp(1.5rem,3vw,3rem)] [@media(max-width:760px)]:block">
        <EnvelopeArtwork />
        <section className="grid items-center px-[clamp(1.5rem,5vw,6rem)] py-10 [@media(max-width:760px)]:px-0 [@media(max-width:760px)]:pt-[2.2rem] [@media(max-width:760px)]:pb-0">
          <div className="relative m-auto w-full max-w-100">
            <div className={loadingLabel ? "invisible" : undefined} inert={Boolean(loadingLabel)}>
              <h1 className="mb-8 font-[Georgia,'Times_New_Roman',serif] text-[clamp(2.7rem,5vw,4.8rem)] leading-[.99] font-normal tracking-[-.065em] [@media(max-width:760px)]:mb-6">
                {title}
              </h1>
              {children}
            </div>
            {loadingLabel && (
              <div className="absolute inset-0 flex items-start pt-6 md:items-center md:pt-0">
                <AccountProgress label={loadingLabel} />
              </div>
            )}
          </div>
        </section>
      </main>
    </AccountPage>
  );
}
