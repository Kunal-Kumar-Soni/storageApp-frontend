import { FiPlus } from "react-icons/fi";

const questions = [
  {
    question: "How do I set up my drive?",
    answer: "Create an account with your email and verify it with the one-time code sent to your inbox. You can also continue with Google. Once you’re signed in, open your drive to upload your first file.",
  },
  {
    question: "Can I upload straight into a project folder?",
    answer: "Yes. Open the folder you want to use, then select Upload file. Use New folder inside a project to keep things like source files and final exports in their own folders.",
  },
  {
    question: "How do I download a copy of a file?",
    answer: "Open the three-dot menu beside the file and choose Download. That same menu lets you rename the file or open Details to check its size and dates.",
  },
  {
    question: "Can I sign out on another device?",
    answer: "Open the account menu in your drive and choose Log out of all devices. Choose Log out of this device to end just your current session.",
  },
];

export default function HomeQuestions() {
  return (
    <section
      id="questions"
      aria-labelledby="questions-heading"
      className="grid gap-6 border-t border-[#cecdbf] py-[clamp(2.75rem,6vw,6rem)] lg:grid-cols-[.8fr_1.2fr] lg:gap-12"
    >
      <h2
        id="questions-heading"
        className="font-[Georgia,serif] self-start text-[clamp(2rem,3.6vw,3.5rem)] lg:mt-2 leading-[.99] font-normal tracking-[-.06em] text-[#20392e]"
      >
        Common questions
      </h2>
      <div className="border-t border-[#abae9f]">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group border-b border-[#cdcec0]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-base font-semibold text-[#20392e] hover:text-[#427056] focus-visible:outline-offset-4 sm:text-lg [&::-webkit-details-marker]:hidden">
              {question}
              <FiPlus
                aria-hidden="true"
                className="size-5 shrink-0 text-[#687854] group-open:rotate-45 motion-safe:transition-transform"
              />
            </summary>
            <p className="max-w-[60ch] pb-6 pr-6 text-[.96rem] leading-7 text-[#526054]">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
