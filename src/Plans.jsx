/* global Razorpay */
import { useEffect, useState } from "react";
import { useLoaderData, useRevalidator } from "react-router-dom";
import { createSubscription } from "./api/subscription";
import { AccountPage } from "./AccountLayout";
import { HiOutlineArrowUpRight, HiOutlineCheck } from "react-icons/hi2";

import { PLAN_CATALOG } from "./data/planCatalog";

function PlanCard({ plan, onSelect, isSubscribed, isSelecting, checkingSubscription }) {
  return (
    <article
      aria-label={isSubscribed ? `${plan.name}, your current plan` : plan.name}
      className={`relative isolate flex flex-col overflow-hidden rounded-xl border p-[clamp(1.5rem,2.5vw,2.5rem)] ${
        isSubscribed
          ? "border-[#234b3c] bg-[#183c31] text-[#fff9ea] shadow-[0_6px_18px_-10px_#173d32a8] [@media(max-width:760px)]:order-first"
          : "border-[#d8d2c1] bg-[#fcfaf4] text-[#213c30]"
      }`}
    >
      {isSubscribed && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-44 bg-[repeating-radial-gradient(ellipse_at_108%_-65%,transparent_0_11px,#dec79333_11.5px_12px,transparent_12.5px_20px)] mask-[linear-gradient(245deg,black,transparent_68%)]" />
      )}
      <div className="mb-6 flex min-h-6 items-center justify-between gap-2">
        <h2 className={`text-sm font-semibold tracking-wide ${isSubscribed ? "text-[#f5e9cc]" : "text-[#425547]"}`}>
          {plan.name}
        </h2>
        {isSubscribed ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4e5bd] px-2.5 py-1 text-xs font-bold text-[#233f31]">
            <HiOutlineCheck className="size-4" aria-hidden="true" /> Current plan
          </span>
        ) : plan.popular && !checkingSubscription && (
          <span className="text-xs font-medium text-[#706447]">Most popular</span>
        )}
      </div>
      <p className="font-[Georgia,serif] text-[clamp(3.6rem,5.5vw,5.5rem)] leading-none tracking-[-.065em]">
        {plan.storage}
      </p>
      <p className={`mt-2 text-sm ${isSubscribed ? "text-[#d7e2d4]" : "text-[#556357]"}`}>{plan.tagline}</p>
      <p className={`mt-7 border-t pt-5 ${isSubscribed ? "border-[#526e60]" : "border-[#dbd8cc]"}`}>
        <strong className="text-2xl font-semibold">₹{plan.price.toLocaleString("en-IN")}</strong>
        <span className="ml-1 text-sm">{plan.period}</span>
      </p>
      <ul className="mt-5 mb-8 grid gap-2.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2.5 text-sm">
            <HiOutlineCheck className={`size-4 shrink-0 ${isSubscribed ? "text-[#dfcb98]" : "text-[#66806b]"}`} aria-hidden="true" /> {feature}
          </li>
        ))}
      </ul>
      {isSubscribed ? (
        <p className="mt-auto flex min-h-11 items-center gap-2 border-t border-[#526e60] pt-2 text-sm text-[#e1e9da]">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#c3d49e]" />
          {plan.period === "/yr" ? "Billed annually" : "Billed monthly"}
        </p>
      ) : (
        <button
          onClick={() => onSelect(plan)}
          disabled={checkingSubscription || isSelecting}
          aria-busy={checkingSubscription || isSelecting}
          className={`mt-auto flex min-h-11 cursor-pointer items-center justify-between rounded-md border border-[#9aa99a] px-4 text-sm font-semibold transition-colors enabled:hover:bg-[#e8ede3] disabled:cursor-default ${checkingSubscription ? "invisible" : ""}`}
        >
          {isSelecting ? "Opening checkout…" : plan.cta}
          <HiOutlineArrowUpRight aria-hidden="true" />
        </button>
      )}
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
  const membership = useLoaderData();
  const { revalidate, state } = useRevalidator();
  return <PlansScreen subscribedPlanIds={membership} onRetry={revalidate} retrying={state === "loading"} />;
}

export function PlansScreen({ subscribedPlanIds, onRetry, retrying }) {
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const currentPeriod = Object.keys(PLAN_CATALOG).find((period) =>
    PLAN_CATALOG[period].some((plan) => subscribedPlanIds?.includes(plan.id)),
  );
  const mode = selectedPeriod ?? currentPeriod ?? "monthly";
  const plans = PLAN_CATALOG[mode];

  const [selectingPlanId, setSelectingPlanId] = useState(null);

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
        <header className="flex items-end justify-between gap-6 [@media(max-width:760px)]:flex-col [@media(max-width:760px)]:items-start">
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
                onClick={() => setSelectedPeriod(period)}
              >
                {period === "monthly" ? "Monthly" : "Yearly"}
              </button>
            ))}
          </div>
        </header>
        <div
          aria-busy={subscribedPlanIds === undefined}
          className="mt-[clamp(2.75rem,5vw,5rem)] grid grid-cols-3 gap-[clamp(.75rem,2vw,2rem)] [@media(max-width:760px)]:grid-cols-1 [@media(max-width:760px)]:gap-8"
        >
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onSelect={handleSelect}
              checkingSubscription={!Array.isArray(subscribedPlanIds)}
              isSubscribed={subscribedPlanIds?.includes(plan.id)}
              isSelecting={selectingPlanId === plan.id}
            />
          ))}
        </div>
        {subscribedPlanIds === null && (
          <p role="status" className="mt-6 text-sm">
            Your subscription status couldn’t be loaded.{" "}
            <button className="font-semibold underline" disabled={retrying} onClick={onRetry}>
              {retrying ? "Retrying…" : "Try again"}
            </button>
          </p>
        )}
        <p className="my-[1.7rem] text-[.78rem] text-[#5e665b]">
          Prices shown are indicative demo rates in Indian rupees.
        </p>
      </main>
    </AccountPage>
  );
}
