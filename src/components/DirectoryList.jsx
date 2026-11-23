import DirectoryItem from "./DirectoryItem";
import { useDirectoryContext } from "../context/DirectoryContext";

const sectionHeading =
  "mb-3.5 flex items-center gap-2.5 text-[clamp(28px,3vw,38px)] font-[Georgia,'Times_New_Roman',serif] font-normal tracking-[-.055em]";
const countBadge =
  "rounded-[50px] border border-[#d6d6ca] px-2 py-1 font-[system-ui,sans-serif] text-[12px] leading-none font-semibold tracking-normal text-[#5f6b60]";

function DirectoryList({ items }) {
  const { progressMap } = useDirectoryContext();
  const folders = items.filter((item) => item.isDirectory);
  const files = items.filter((item) => !item.isDirectory);

  return (
    <div>
      {folders.length > 0 && (
        <section className="my-7.5">
          <h2 className={sectionHeading}>
            Folders <span className={countBadge}>{folders.length}</span>
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(220px,100%),1fr))] gap-3">
            {folders.map((item) => (
              <DirectoryItem key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
      {files.length > 0 && (
        <section className="my-7.5">
          <h2 className={sectionHeading}>
            Files <span className={countBadge}>{files.length}</span>
          </h2>
          <div
            className="grid grid-cols-[minmax(0,1fr)_145px_85px_36px] items-center gap-3.5 px-3 [@media(max-width:700px)]:grid-cols-[minmax(0,1fr)_60px_32px] [@media(max-width:700px)]:gap-1.5 [@media(max-width:700px)]:px-1 border-y border-[#d6d6ca] py-2.5 font-[system-ui,sans-serif] text-[10px] leading-[1.3] font-semibold tracking-[.12em] text-[#556256] uppercase"
            aria-hidden="true"
          >
            <span>Name</span>
            <span className="[@media(max-width:700px)]:hidden">Date added</span>
            <span>Size</span>
            <span />
          </div>
          {files.map((item) => (
            <DirectoryItem key={item.id} item={item} uploadProgress={progressMap[item.id] || 0} />
          ))}
        </section>
      )}
    </div>
  );
}

export default DirectoryList;
