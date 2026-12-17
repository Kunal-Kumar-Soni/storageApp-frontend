import { FiMoreHorizontal } from "react-icons/fi";
import DriveItemIcon from "./DriveItemIcon";
import ContextMenu from "./ContextMenu";
import { useDirectoryContext } from "../context/DirectoryContext";
import { formatSize } from "../../utils/formatSize";

const folderRow =
  "flex items-center justify-between rounded-[5px] border border-[#dad1b8] bg-[#eee9d9] py-[15px] pr-2.5 pl-4 hover:bg-[#e9e1cb]";
const fileRow =
  "grid grid-cols-[minmax(0,1fr)_145px_85px_36px] items-center gap-3.5 px-3 [@media(max-width:700px)]:grid-cols-[minmax(0,1fr)_60px_32px] [@media(max-width:700px)]:gap-1.5 [@media(max-width:700px)]:px-1 border-b border-[#d6d6ca] py-[9px] hover:bg-[#efefe5] focus-within:bg-[#efefe5]";

function DirectoryItem({ item, uploadProgress }) {
  const { handleRowClick, activeContextMenu, handleContextMenu, isUploading } =
    useDirectoryContext();
  const isOpen = activeContextMenu === item.id;
  const date = new Date(item.createdAt);
  const uploading = Boolean(item.isUploading);
  const openItem = () => {
    if (!activeContextMenu && !isUploading)
      handleRowClick(item.isDirectory ? "directory" : "file", item.id);
  };

  return (
    <div
      className={`relative min-w-0 ${item.isDirectory ? folderRow : fileRow} ${isOpen ? "z-5" : ""}`}
      onContextMenu={(e) => handleContextMenu(e, item.id)}
    >
      <button
        type="button"
        className="flex min-w-0 cursor-pointer items-center gap-3 text-left after:absolute after:inset-0"
        title={item.name}
        onClick={openItem}
      >
        <DriveItemIcon item={item} folder={item.isDirectory} />
        <span className="block min-w-0 truncate text-[14px] font-semibold">{item.name}</span>
      </button>
      {!item.isDirectory && (
        <>
          <span className="text-[12px] text-[#566259] tabular-nums [@media(max-width:700px)]:hidden">
            {Number.isNaN(date.valueOf())
              ? "—"
              : date.toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
          </span>
          <span className="text-[12px] text-[#566259] tabular-nums">{formatSize(item.size)}</span>
        </>
      )}
      <button
        className="relative flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-[#d9dece]"
        onClick={(e) => handleContextMenu(e, item.id)}
        aria-label={`Actions for ${item.name}`}
        aria-expanded={isOpen}
      >
        <FiMoreHorizontal />
      </button>
      {isOpen && <ContextMenu item={item} isUploadingItem={uploading} />}
      {uploading && (
        <div className="col-span-full text-[12px]" role="status">
          <progress className="accent-[#173d32]" value={uploadProgress} max="100" /> Uploading{" "}
          {Math.floor(uploadProgress)}%
        </div>
      )}
    </div>
  );
}

export default DirectoryItem;
