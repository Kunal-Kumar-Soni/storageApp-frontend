import { FiTrash2 } from "react-icons/fi";
import { AccountPage } from "./AccountLayout";

export default function TrashPage() {
  return (
    <AccountPage>
      <main className="mx-auto max-w-7xl">
        <h1 className="mt-4 mb-7 font-[Georgia,serif] text-[clamp(2.8rem,5vw,4.75rem)] leading-tight tracking-[-.055em]">
          Trash
        </h1>
        <section
          aria-labelledby="trash-empty"
          className="grid min-h-72 place-content-center justify-items-center rounded-xl border border-[#d6d6ca] bg-[#fbfaf5] px-6 py-14 text-center"
        >
          <span className="grid size-16 place-items-center rounded-2xl border border-[#d4d8c9] bg-[#eaf0e5] text-[#42624e]">
            <FiTrash2 className="size-7" aria-hidden="true" />
          </span>
          <h2 id="trash-empty" className="mt-5 font-[Georgia,serif] text-3xl tracking-[-.04em]">
            Your trash is empty
          </h2>
        </section>
      </main>
    </AccountPage>
  );
}
