import {
  FiArchive,
  FiCode,
  FiFile,
  FiFileText,
  FiFilm,
  FiFolder,
  FiImage,
  FiMoreHorizontal,
} from "react-icons/fi";
import ContextMenu from "./ContextMenu";
import { useDirectoryContext } from "../context/DirectoryContext";
import { formatSize } from "../../utils/formatSize";

const fileIcons = {
  pdf: FiFileText,
  image: FiImage,
  video: FiFilm,
  archive: FiArchive,
  code: FiCode,
};

const folderRow =
  "flex items-center justify-between rounded-[5px] border border-[#dad1b8] bg-[#eee9d9] py-[15px] pr-2.5 pl-4 hover:bg-[#e9e1cb]";
const fileRow =
  "grid grid-cols-[minmax(0,1fr)_145px_85px_36px] items-center gap-3.5 px-3 [@media(max-width:700px)]:grid-cols-[minmax(0,1fr)_60px_32px] [@media(max-width:700px)]:gap-1.5 [@media(max-width:700px)]:px-1 border-b border-[#d6d6ca] py-[9px] hover:bg-[#efefe5] focus-within:bg-[#efefe5]";
const iconColors = {
  folder: "bg-transparent text-[26px] text-[#876a2b]",
  pdf: "bg-[#f1e5dd] text-[18px] text-[#995848]",
  image: "bg-[#e4ebec] text-[18px] text-[#426b7b]",
};
const genericIcon = "bg-[#e6ebe2] text-[18px] text-[#446754]";

function DirectoryItem({ item, uploadProgress }) {
  const { handleRowClick, activeContextMenu, handleContextMenu, getFileIcon, isUploading } =
    useDirectoryContext();
  const isOpen = activeContextMenu === item.id;
  const type = item.isDirectory ? "folder" : getFileIcon(item.name);
  const Icon = item.isDirectory ? FiFolder : fileIcons[type] || FiFile;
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
        <span
          className={`grid h-9.5 flex-[0_0_34px] place-items-center rounded-sm ${iconColors[type] || genericIcon}`}
        >
          <Icon aria-hidden="true" />
        </span>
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
