/* global Razorpay */
import { useState } from "react";
import { createSubscription, getSubscription } from "./api/subscription";
import { useEffect } from "react";
import LoadingIndicator from "./components/LoadingIndicator";
import { AccountPage } from "./AccountLayout";
import { HiOutlineArrowUpRight, HiOutlineCheck } from "react-icons/hi2";

const PLAN_CATALOG = {
  monthly: [
    {
      id: "plan_TezFOTuBXRSszs",
      name: "Starter",
      tagline: "Great for individuals",
      storage: "2 TB",
      price: 199,
      period: "/mo",
      cta: "Choose 2 TB",
      features: ["Secure cloud storage", "Link & folder sharing", "Basic support"],
      popular: false,
    },
    {
      id: "plan_TezIEf0LoEdsWx",
      name: "Pro",
      tagline: "For creators & devs",
      storage: "5 TB",
      price: 399,
      period: "/mo",
      cta: "Choose 5 TB",
      features: ["Everything in Starter", "Priority uploads", "Email support"],
      popular: true,
    },
    {
      id: "plan_TezLgBhYeFr1Tj",
      name: "Ultimate",
      tagline: "Teams & power users",
      storage: "10 TB",
      price: 699,
      period: "/mo",
      cta: "Choose 10 TB",
      features: ["Everything in Pro", "Version history", "Priority support"],
      popular: false,
    },
  ],
  yearly: [
    {
      id: "plan_TezGc86qpAviFU",
      name: "Starter",
      tagline: "Great for individuals",
      storage: "2 TB",
      price: 1999,
      period: "/yr",
      cta: "Choose 2 TB",
      features: ["Secure cloud storage", "Link & folder sharing", "Basic support"],
      popular: false,
    },
    {
      id: "plan_TezK4Wc6EwJrT6",
      name: "Pro",
      tagline: "For creators & devs",
      storage: "5 TB",
      price: 3999,
      period: "/yr",
      cta: "Choose 5 TB",
      features: ["Everything in Starter", "Priority uploads", "Email support"],
      popular: true,
    },
    {
      id: "plan_TezNVbbASNC2kt",
      name: "Ultimate",
      tagline: "Teams & power users",
      storage: "10 TB",
      price: 6999,
      period: "/yr",
      cta: "Choose 10 TB",
      features: ["Everything in Pro", "Version history", "Priority support"],
      popular: false,
    },
  ],
};

function PlanCard({ plan, onSelect, isSubscribed, isSelecting }) {
  return (
    <article
      className={`flex flex-col ${
        plan.popular
          ? "[--cover:#183d32] [--line:#798c7e] text-[#f6f0db]"
          : "[--cover:#e8e0cd] [--line:#b8ac92] nth-[3]:[--cover:#dfd4bf]"
      }`}
    >
      <div className="flex items-end justify-between gap-2">
        <div className="self-start rounded-[5px_0_0] bg-(--cover) pt-[.8rem] pr-10 pb-[.3rem] pl-6 [clip-path:polygon(0_0,calc(100%-1rem)_0,100%_100%,0_100%)]">
          <h2 className="font-[system-ui,sans-serif] text-[.8rem] leading-normal font-semibold tracking-[.11em] uppercase">
            {plan.name}
          </h2>
        </div>
        {plan.popular && (
          <span className="pb-[.3rem] text-[.72rem] font-semibold text-[#725a2b]">
            Most popular
          </span>
        )}
      </div>
      <div className="flex h-full flex-col rounded-[0_5px_5px] bg-(--cover) px-[clamp(1.25rem,2.1vw,2.2rem)] pt-6 pb-[clamp(1.25rem,2.1vw,2.2rem)] shadow-[0_3px_0_-1px_#f7f4eb,0_5px_0_-1px_var(--line)] [@media(max-width:760px)]:p-6">
        <div>
          <div className="font-[Georgia,'Times_New_Roman',serif] text-[clamp(3.5rem,6.7vw,6.4rem)] leading-none font-normal tracking-[-.07em] [@media(max-width:760px)]:text-[4rem]">
            {plan.storage}
          </div>
          <p className="mt-2 text-[.9rem]">{plan.tagline}</p>
        </div>
        <div className="mt-[1.6rem] border-t border-(--line) pt-4 text-[1.45rem] font-semibold">
          ₹{plan.price.toLocaleString("en-IN")}{" "}
          <small className="text-[.8rem] font-normal">{plan.period}</small>
        </div>
        <ul className="mt-[1.3rem] mb-[1.8rem] grid gap-2">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-[.88rem]">
              <HiOutlineCheck className="shrink-0" aria-hidden="true" /> {feature}
            </li>
          ))}
        </ul>
        <button
          onClick={() => onSelect(plan)}
          disabled={isSelecting || isSubscribed}
          className={`mt-auto flex cursor-pointer items-center justify-between rounded-[3px] border px-4 py-[.7rem] font-[system-ui,sans-serif] text-[.88rem] leading-normal font-semibold disabled:cursor-default disabled:opacity-70 ${
            plan.popular
              ? "border-[#e5ce98] bg-[#e5ce98] text-[#183d32] enabled:hover:bg-[#f4e3bd]"
              : "border-current enabled:hover:bg-[#183d32] enabled:hover:text-[#f7f4eb]"
          }`}
        >
          {isSubscribed ? "Already subscribed" : isSelecting ? "Opening checkout…" : plan.cta}
          {isSubscribed ? (
            <HiOutlineCheck aria-hidden="true" />
          ) : (
            <HiOutlineArrowUpRight aria-hidden="true" />
          )}
        </button>
      </div>
    </article>
  );
}

function razorpayPopup({ subscriptionId }) {
  const rzp = new Razorpay({
    key: import.meta.env.VITE_RAZORPAY_KEY,
    name: "Kunal Kumar",
    subscription_id: subscriptionId,
    currency: "INR",
    handler: async (response) => {
      console.log(response);
    },
  });
  rzp.on("payment.failed", (res) => {
    console.log(res);
  });
  rzp.open();
}

export default function Plans() {
  const [mode, setMode] = useState("monthly");
  const plans = PLAN_CATALOG[mode];

  const [subscribedPlanIds, setSubscribedPlanIds] = useState([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [selectingPlanId, setSelectingPlanId] = useState(null);
  const getSubscriptionData = async () => {
    try {
      const data = await getSubscription();
      setSubscribedPlanIds(data.subscribedPlanIds);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoadingPlans(false);
    }
  };
  useEffect(() => {
    getSubscriptionData();
  }, []);

  async function handleSelect(plan) {
    try {
      setSelectingPlanId(plan.id);
      const { subscriptionId } = await createSubscription(plan.id);
      razorpayPopup({ subscriptionId });
    } finally {
      setSelectingPlanId(null);
    }
  }

  useEffect(() => {
    const razorpayScript = document.querySelector("#rzp-script");
    if (razorpayScript) return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.id = "rzp-script";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return (
    <AccountPage>
      <main className="mx-auto max-w-295 pt-[clamp(3rem,6vw,6.5rem)]">
        <header className="mb-[clamp(2.5rem,5vw,5rem)] flex items-end justify-between gap-6 [@media(max-width:760px)]:mb-8 [@media(max-width:760px)]:flex-col [@media(max-width:760px)]:items-start">
          <div>
            <h1 className="mb-3 font-[Georgia,'Times_New_Roman',serif] text-[clamp(2.7rem,5vw,4.8rem)] leading-[.99] font-normal tracking-[-.065em]">
              Storage plans<span className="text-[#a27940]">.</span>
            </h1>
            <p className="text-[#536458]">Choose the space you need for your files.</p>
          </div>
          <div
            className="inline-flex rounded-[99px] border border-[#cbc8b7] p-1"
            role="group"
            aria-label="Billing period"
          >
            {["monthly", "yearly"].map((period) => (
              <button
                className="cursor-pointer rounded-[inherit] px-[1.2rem] py-2 text-[.85rem] aria-pressed:bg-[#183d32] aria-pressed:text-white"
                key={period}
                aria-pressed={mode === period}
                onClick={() => setMode(period)}
              >
                {period === "monthly" ? "Monthly" : "Yearly"}
              </button>
            ))}
          </div>
        </header>
        {isLoadingPlans ? (
          <LoadingIndicator label="Checking your subscription…" />
        ) : (
          <div className="grid grid-cols-3 gap-[clamp(.75rem,2vw,2rem)] [@media(max-width:760px)]:grid-cols-1 [@media(max-width:760px)]:gap-8">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                onSelect={handleSelect}
                isSubscribed={subscribedPlanIds.includes(plan.id)}
                isSelecting={selectingPlanId === plan.id}
              />
            ))}
          </div>
        )}
        <p className="my-[1.7rem] text-[.78rem] text-[#5e665b]">
          Prices shown are indicative demo rates in Indian rupees.
        </p>
      </main>
    </AccountPage>
  );
}
