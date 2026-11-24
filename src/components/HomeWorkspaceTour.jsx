import { useState } from "react";
import { FiArchive, FiFileText, FiFolder, FiImage } from "react-icons/fi";

const folders = [
  {
    name: "Field notes",
    files: [
      { name: "Coastal survey.pdf", size: "2.4 MB", kind: "document" },
      { name: "Interview notes.docx", size: "48 KB", kind: "document" },
      { name: "Site sketch.png", size: "860 KB", kind: "image" },
    ],
  },
  {
    name: "Photographs",
    files: [
      { name: "Morning light.jpg", size: "6.2 MB", kind: "image" },
      { name: "Tide pools.jpg", size: "4.8 MB", kind: "image" },
      { name: "Contact sheet.pdf", size: "1.3 MB", kind: "document" },
    ],
  },
  {
    name: "Deliverables",
    files: [
      { name: "Final report.pdf", size: "3.1 MB", kind: "document" },
      { name: "Cover artwork.png", size: "1.7 MB", kind: "image" },
      { name: "Project archive.zip", size: "18 MB", kind: "archive" },
    ],
  },
];

const fileIcons = {
  document: <FiFileText />,
  image: <FiImage />,
  archive: <FiArchive />,
};

export default function HomeWorkspaceTour() {
  const [folder, setFolder] = useState(folders[0]);

  return (
    <section
      id="drive-preview"
      aria-labelledby="drive-preview-title"
      className="grid overflow-hidden rounded-[10px] border border-[#d4ccb9] bg-[#ece6d7] md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]"
    >
      <div className="relative min-h-48 sm:min-h-64">
        <img
          alt="Coastal photographs and a pencil sketch from the example field project"
          src="/coastal-fieldwork.webp"
          width="1080"
          height="720"
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
      </div>
      <div className="min-w-0 p-[clamp(20px,3vw,48px)]">
        <h2
          id="drive-preview-title"
          className="max-w-[16ch] font-[Georgia,serif] text-[clamp(2.4rem,4.1vw,4.7rem)] leading-[1.02] font-normal tracking-[-.06em]"
        >
          A field trip, filed away.
        </h2>
        <p className="mt-4 mb-6 max-w-[48ch] text-[.98rem] leading-7 text-[#495b4e]">
          Survey notes, photographs, and the final report all belong to one project.
          Choose a folder to explore this example drive.
        </p>

        <div className="flex items-end gap-1" role="group" aria-label="Example folders">
          {folders.map((item) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={item === folder}
              aria-controls="example-folder-files"
              onClick={() => setFolder(item)}
              className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-t-[7px] border border-b-0 border-[#c9c1ac] bg-[#dfd7c0] px-1 py-2 text-[.71rem] leading-snug font-semibold text-[#354c3f] transition-colors hover:bg-[#d6cdb5] aria-pressed:border-[#214535] aria-pressed:bg-[#214535] aria-pressed:text-[#fff6de] sm:flex-initial sm:px-4 sm:text-sm"
            >
              {item.name}
            </button>
          ))}
        </div>
        <div
          id="example-folder-files"
          className="overflow-hidden rounded-[0_6px_6px_6px] border border-[#bfb8a6] border-t-[3px] border-t-[#214535] bg-[#fffdf5] shadow-[0_4px_0_-2px_#e1dac7,0_5px_0_-2px_#c2baa8,0_12px_22px_-16px_#3a3929]"
        >
          <div className="flex items-center gap-3 border-b border-[#dedacc] px-[clamp(12px,2vw,28px)] py-5">
            <FiFolder aria-hidden="true" className="shrink-0 text-lg text-[#866e3c]" />
            <h3 className="font-[Georgia,serif] text-2xl tracking-[-.045em]">{folder.name}</h3>
            <span className="ml-auto whitespace-nowrap text-xs text-[#626b5d]">{folder.files.length} files</span>
          </div>
          <ul aria-label={`Sample files in ${folder.name}`}>
            {folder.files.map((file) => (
              <li
                key={file.name}
                className="flex min-h-14 items-center gap-2.5 border-[#ebe6d8] px-[clamp(12px,2vw,28px)] py-2.5 not-last:border-b sm:gap-3"
              >
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-[3px] bg-[#efeee3] text-[#52634f]">
                  {fileIcons[file.kind]}
                </span>
                <span className="min-w-0 wrap-anywhere text-[.81rem] leading-snug font-medium sm:text-sm">{file.name}</span>
                <span className="ml-auto shrink-0 text-xs text-[#626b5d] tabular-nums">{file.size}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
