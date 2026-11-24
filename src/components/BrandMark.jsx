import { FiLayers } from "react-icons/fi";

export default function BrandMark({ className = "h-9 w-9", tone = "pine" }) {
  const colors = tone === "sage"
    ? "border-[#ced4c4] bg-[#e9ecdf] text-[#355340]"
    : "border-[#69816b] bg-[#203b32] text-[#eddeae]";
  return (
    <span aria-hidden="true" className={`${colors} ${className} grid shrink-0 place-items-center rounded-lg border`}>
      <FiLayers size="62%" strokeWidth="1.6" />
    </span>
  );
}
