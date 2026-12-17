import { useLayoutEffect, useRef } from "react";
import { FiDownload, FiEdit2, FiInfo, FiTrash2, FiX } from "react-icons/fi";
import { useDirectoryContext } from "../context/DirectoryContext";

export const menuAction =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-[14px] hover:bg-[#edeee3]";

export function ActionMenu({ name, children }) {
  const menuRef = useRef(null);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    function positionMenu() {
      const row = menu.parentElement.getBoundingClientRect();
      const below = window.innerHeight - row.bottom - 6;
      const above = row.top - 6;
      const opensAbove = below < menu.scrollHeight + 2 && above > below;
      menu.dataset.side = opensAbove ? "above" : "below";
      menu.style.maxHeight = Math.max(0, opensAbove ? above : below) + "px";
    }
    positionMenu();
    window.addEventListener("resize", positionMenu);
    window.addEventListener("scroll", positionMenu, true);
    return () => {
      window.removeEventListener("resize", positionMenu);
      window.removeEventListener("scroll", positionMenu, true);
    };
  }, []);

  return (
    <div
      ref={menuRef}
      className="absolute overflow-y-auto data-[side=below]:top-[calc(100%-6px)] data-[side=above]:bottom-[calc(100%-6px)] right-2 z-10 min-w-37.5 rounded-md border border-[#d3d1c2] bg-[#fffcf3] p-1.25 shadow-[0_10px_28px_#233b2f21]"
      role="group"
      aria-label={`Actions for ${name}`}
    >
      {children}
    </div>
  );
}

function ContextMenu({ item, isUploadingItem }) {
  const { handleCancelUpload, setDeleteItem, openRenameModal, openDetailsPopup } =
    useDirectoryContext();

  return (
    <ActionMenu name={item.name}>
      {isUploadingItem && item.isUploading ? (
        <button className={menuAction} onClick={() => handleCancelUpload(item.id)}
          disabled={item.phase === "finishing" || item.phase === "cancelling"}>
          <FiX /> {item.phase === "finishing" ? "Finishing upload…" : item.phase === "cancelling" ? "Cancelling…" : item.phase === "cancelFailed" ? "Retry cancellation" : "Cancel upload"}
        </button>
      ) : (
        <>
          {!item.isDirectory && (
            <a
              className={menuAction}
              href={`${import.meta.env.VITE_BACKEND_BASE_URL}/file/${item.id}?action=download`}
            >
              <FiDownload /> Download
            </a>
          )}
          <button
            className={menuAction}
            onClick={() =>
              openRenameModal(item.isDirectory ? "directory" : "file", item.id, item.name)
            }
          >
            <FiEdit2 /> Rename
          </button>
          <button className={menuAction} onClick={() => openDetailsPopup(item)}>
            <FiInfo /> Details
          </button>
          <button className={`${menuAction} text-[#8e3a33]`} onClick={() => setDeleteItem(item)}>
            <FiTrash2 /> Move to Trash
          </button>
        </>
      )}
    </ActionMenu>
  );
}

export default ContextMenu;
