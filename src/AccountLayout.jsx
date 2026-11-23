import { Link } from "react-router-dom";
import { HiOutlineArrowLeft } from "react-icons/hi2";
import BrandMark from "./components/BrandMark";

export function AccountPage({ children }) {
  return (
    <div className="min-h-svh bg-[#f7f4eb] px-[clamp(1.2rem,5vw,5rem)] pb-12 text-[#183d32] [@media(max-width:760px)]:pb-8">
      <header className="mx-auto flex min-h-19 max-w-360 items-center justify-between border-b border-[#cbc8b7] [@media(max-width:760px)]:min-h-16">
        <Link
          to="/"
          className="font-[Georgia,serif] text-[clamp(1.25rem,2vw,1.6rem)] leading-[normal] font-semibold tracking-[-.065em] inline-flex items-center gap-[.65rem]"
        >
          <BrandMark /> StorageApp
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-[.65rem] text-[.85rem] font-[550] hover:underline"
        >
          <HiOutlineArrowLeft aria-hidden="true" /> Home
        </Link>
      </header>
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

export default function AccountLayout({ title, children }) {
  return (
    <AccountPage>
      <main className="mx-auto grid max-w-360 grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] pt-[clamp(1.5rem,3vw,3rem)] [@media(max-width:760px)]:block">
        <EnvelopeArtwork />
        <section className="grid items-center px-[clamp(1.5rem,5vw,6rem)] py-10 [@media(max-width:760px)]:px-0 [@media(max-width:760px)]:pt-[2.2rem] [@media(max-width:760px)]:pb-0">
          <div className="m-auto w-full max-w-100`">
            <h1 className="mb-8 font-[Georgia,'Times_New_Roman',serif] text-[clamp(2.7rem,5vw,4.8rem)] leading-[.99] font-normal tracking-[-.065em] [@media(max-width:760px)]:mb-6">
              {title}
            </h1>
            {children}
          </div>
        </section>
      </main>
    </AccountPage>
  );
}
