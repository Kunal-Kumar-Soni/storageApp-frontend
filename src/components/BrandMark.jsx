import { FiLayers } from "react-icons/fi";

export default function BrandMark({ className = "h-9 w-9" }) {
  return (
    <span aria-hidden="true" className={`border border-[#69816b] bg-[#203b32] text-[#eddeae] ${className} grid shrink-0 place-items-center rounded-lg`}>
      <FiLayers size="62%" strokeWidth="1.6" />
    </span>
  );
}
