import { useState } from "react";

export default function UserAvatar({ name, picture, className = "size-10 rounded-md text-sm font-semibold" }) {
  const [failedPicture, setFailedPicture] = useState(null);
  const source = picture?.trim();
  const initial = name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <span
      aria-hidden="true"
      className={`${className} relative grid shrink-0 place-items-center overflow-hidden bg-[#294b3b] text-[#f9eac5]`}
    >
      {initial}
      {source && source !== failedPicture && (
        <img
          key={source}
          src={source}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailedPicture(source)}
        />
      )}
    </span>
  );
}
