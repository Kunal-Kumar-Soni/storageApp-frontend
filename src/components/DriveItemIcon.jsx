import { FiCode, FiMusic } from "react-icons/fi";

const types = [
  { extensions: ["pdf"], color: "#bd4e3f", label: "PDF" },
  {
    extensions: ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "heic", "bmp"],
    color: "#387b85",
    kind: "image",
  },
  { extensions: ["mp4", "mov", "avi", "mkv", "webm", "m4v"], color: "#7962a5", kind: "video" },
  { extensions: ["zip", "rar", "tar", "gz", "7z"], color: "#ab712c", kind: "archive" },
  { extensions: ["js", "jsx", "ts", "tsx", "html", "css", "py", "java", "json"], color: "#426584", icon: FiCode },
  { extensions: ["mp3", "wav", "m4a", "flac", "ogg"], color: "#af526f", icon: FiMusic },
  { extensions: ["txt", "md", "doc", "docx", "rtf"], color: "#426fad", kind: "document" },
  { extensions: ["csv", "xls", "xlsx"], color: "#35805c", kind: "spreadsheet" },
];

function FolderIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 28" className="w-7.5 drop-shadow-[0_2px_1px_#65461726]">
      <path
        fill="#ac7837"
        d="M2 6a3 3 0 0 1 3-3h7l4 3h11a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z"
      />
      <rect x="4" y="8" width="24" height="12" rx="1.5" fill="#fff6de" />
      <path
        fill="#e6bb6c"
        stroke="#bc8a42"
        d="M3 11h26a2 2 0 0 1 2 2l-1.3 10a2.5 2.5 0 0 1-2.5 2.2H4.8A2.5 2.5 0 0 1 2.3 23L1 13a2 2 0 0 1 2-2Z"
      />
      <path d="M3 12h26" stroke="#ffe1a2" strokeLinecap="round" />
    </svg>
  );
}

function FileIcon({ item }) {
  const extension = (item.extension || item.name.split(".").pop()).replace(/^\./, "").toLowerCase();
  const type = types.find(({ extensions }) => extensions.includes(extension));
  const Glyph = type?.icon;
  const label = type?.label ?? extension.slice(0, 3).toUpperCase();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 30 34"
      className="w-7 drop-shadow-[0_2px_1px_#43321c21]"
      color={type?.color ?? "#60776b"}
    >
      <path
        d="M7 1.5h12l8 8v20a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-25a3 3 0 0 1 3-3Z"
        fill="#fffef8"
        stroke="currentColor"
        strokeOpacity=".65"
      />
      <path d="M4.5 5Q4.5 2 7 2h12l7.5 7.5V30q0 2-3 2H7q-2.5 0-2.5-3Z" fill="currentColor" opacity=".12" />
      <path d="M19 2v5a3 3 0 0 0 3 3h5" fill="currentColor" opacity=".72" />
      {type?.kind === "image" ? (
        <>
          <rect x="7" y="13" width="17" height="15" rx="2" fill="#95c8d2" />
          <circle cx="19.5" cy="17" r="2.2" fill="#fff1ab" />
          <path d="m7 24 5-6 6 7 3-3 3 3v1q0 2-2 2H9q-2 0-2-2Z" fill="currentColor" />
        </>
      ) : type?.kind === "video" ? (
        <>
          <circle cx="15.5" cy="20.5" r="8" fill="currentColor" />
          <path d="M13.5 16.5v8l6-4Z" fill="white" />
        </>
      ) : Glyph ? (
        <Glyph x="7" y="12" width="17" height="17" strokeWidth="2.6" />
      ) : (
        <>
          <path d="M9 10h6m-6 4h13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".65" />
          {type ? (
            <>
              <rect x="1" y="17" width="24" height="12" rx="2.5" fill="currentColor" />
              <text x="13" y="26" fill="white" fontFamily="system-ui" fontSize="8.5" fontWeight="800" textAnchor="middle">
                {label}
              </text>
            </>
          ) : (
            <path d="M9 18h13M9 22h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".65" />
          )}
        </>
      )}
    </svg>
  );
}

export default function DriveItemIcon({ item, folder, className = "" }) {
  return (
    <span className={`grid h-9.5 w-8.5 shrink-0 place-items-center ${className}`}>
      {folder ? <FolderIcon /> : <FileIcon item={item} />}
    </span>
  );
}
