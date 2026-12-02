import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import DirectoryHeader from "./components/DirectoryHeader";
import CreateDirectoryModal from "./components/CreateDirectoryModal";
import RenameModal from "./components/RenameModal";
import DirectoryList from "./components/DirectoryList";
import { DirectoryContext } from "./context/DirectoryContext";

import {
  getDirectoryItems,
  createDirectory,
  deleteDirectory,
  renameDirectory,
} from "./api/directoryApi";

import { cancelUpload, deleteFile, renameFile, uploadComplete, uploadInitiate } from "./api/fileApi";
import DetailsPopup from "./components/DetailsPopup";
import ConfirmDeleteModal from "./components/ConfirmDeleteModel";
import LoadingIndicator from "./components/LoadingIndicator";

const inaccessibleDirectory = "Directory not found or you do not have access to it!";

function DirectoryView() {
  const { dirId } = useParams();
  const navigate = useNavigate();

  const { state: locationState } = useLocation();
  const [directory, setDirectory] = useState(null);
  const [directoryVersion, setDirectoryVersion] = useState(0);
  const [actionError, setErrorMessage] = useState("");
  const current = directory && directory.id === dirId ? directory : null;
  const directoryName = dirId
    ? current?.name || locationState?.folderName || "Folder"
    : "My workspace";
  const errorMessage = actionError || current?.error;
  const accessDenied = current?.error === inaccessibleDirectory;
  const loadFailed = Boolean(current?.error && !current.files);
  const [showCreateDirModal, setShowCreateDirModal] = useState(false);
  const [newDirname, setNewDirname] = useState("New Folder");
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameType, setRenameType] = useState(null);
  const [renameId, setRenameId] = useState(null);
  const [renameValue, setRenameValue] = useState("");

  const [storageVersion, setStorageVersion] = useState(0);

  const fileInputRef = useRef(null);

  // Single-file upload state
  const [uploadItem, setUploadItem] = useState(null); // { id, file, name, size, progress, isUploading }
  const xhrRef = useRef(null);
  const initiatingUpload = useRef(false);

  const [activeContextMenu, setActiveContextMenu] = useState(null);
  const [detailsItem, setDetailsItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const openDetailsPopup = (item) => setDetailsItem(item);
  const closeDetailsPopup = () => setDetailsItem(null);

  function refreshDirectory() {
    setDirectoryVersion((version) => version + 1);
  }

  useEffect(() => {
    let active = true;

    getDirectoryItems(dirId)
      .then((data) => {
        if (!active) return;
        setDirectory({
          id: dirId,
          name: data.name,
          folders: [...data.directories].reverse(),
          files: [...data.files].reverse(),
          breadcrumbs: data.breadcrumbs ?? [],
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }
        const error = err.response?.data?.error || err.message;
        setDirectory((previous) => {
          const keepItems = previous?.id === dirId && ![403, 404].includes(err.response?.status);
          return { ...(keepItems ? previous : {}), id: dirId, error };
        });
      });

    return () => {
      active = false;
    };
  }, [dirId, directoryVersion, navigate]);

  useEffect(() => {
    setErrorMessage("");
    setActiveContextMenu(null);
  }, [dirId]);

  function getFileIcon(filename) {
    const ext = filename.split(".").pop().toLowerCase();
    switch (ext) {
      case "pdf":
        return "pdf";
      case "png":
      case "jpg":
      case "jpeg":
      case "gif":
        return "image";
      case "mp4":
      case "mov":
      case "avi":
      case "mkv":
        return "video";
      case "zip":
      case "rar":
      case "tar":
      case "gz":
        return "archive";
      case "js":
      case "jsx":
      case "ts":
      case "tsx":
      case "html":
      case "css":
      case "py":
      case "java":
        return "code";
      default:
        return "alt";
    }
  }

  function handleRowClick(type, id) {
    if (type === "directory") {
      const folder = current?.folders?.find((entry) => entry.id === id);
      navigate(`/dashboard/directory/${id}`, { state: { folderName: folder?.name } });
    } else window.location.href = `${import.meta.env.VITE_BACKEND_BASE_URL}/file/${id}`;
  }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (initiatingUpload.current || uploadItem?.isUploading) {
      setErrorMessage("An upload is already in progress. Please wait.");
      setTimeout(() => setErrorMessage(""), 3000);
      e.target.value = "";
      return;
    }

    initiatingUpload.current = true;
    e.target.value = "";
    const tempItem = {
      file,
      parentDirId: dirId,
      name: file.name,
      size: file.size,
      id: `temp-${crypto.randomUUID()}`,
      isUploading: true,
      progress: 0,
    };

    try {
      const data = await uploadInitiate({
        name: file.name,
        size: file.size,
        contentType: file.type,
        parentDirId: dirId,
      });

      const { uploadedSignedUrl, fileId } = data;

      // Optimistically show the file in the list
      setUploadItem({ ...tempItem, fileId });

      startUpload({ item: tempItem, uploadedSignedUrl, fileId });
    } catch (err) {
      setErrorMessage(err.response?.data?.error || err.message);
      setTimeout(() => setErrorMessage(""), 3000);
    } finally {
      initiatingUpload.current = false;
    }
  }

  function startUpload({ item, uploadedSignedUrl, fileId }) {
    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;

    xhr.open("PUT", uploadedSignedUrl);

    xhr.upload.addEventListener("progress", (evt) => {
      if (evt.lengthComputable) {
        const progress = (evt.loaded / evt.total) * 100;
        setUploadItem((prev) => (prev ? { ...prev, progress } : prev));
      }
    });

    xhr.onload = async () => {
      xhrRef.current = null;
      setUploadItem(prev => prev && { ...prev, phase: "finishing" });
      try {
        if (xhr.status !== 200) throw new Error("File could not be uploaded.");
        await uploadComplete(fileId);
        setStorageVersion((version) => version + 1);
        setDirectory((previous) => {
          if (
            !previous ||
            previous.id !== item.parentDirId ||
            previous.files?.some((file) => file.id === fileId)
          )
            return previous;
          const uploadedFile = {
            id: fileId,
            name: item.name,
            size: item.size,
            createdAt: new Date().toISOString(),
          };
          return { ...previous, files: [uploadedFile, ...(previous.files || [])] };
        });
      } catch (err) {
        setErrorMessage(err.response?.data?.error || err.message);
        setTimeout(() => setErrorMessage(""), 3000);
      } finally {
        setUploadItem(null);
        refreshDirectory();
      }
    };

    xhr.onerror = () => {
      xhrRef.current = null;
      setErrorMessage("Something went wrong!");
      setUploadItem(null);
      setTimeout(() => setErrorMessage(""), 3000);
    };

    xhr.send(item.file);
  }

  async function handleCancelUpload(tempId) {
    if (uploadItem?.id !== tempId || (!xhrRef.current && uploadItem.phase !== "cancelFailed")) return;
    const xhr = xhrRef.current;
    xhrRef.current = null;
    xhr?.abort();
    setUploadItem(prev => prev && { ...prev, phase: "cancelling" });
    try {
      await cancelUpload(uploadItem.fileId);
      setUploadItem(null);
      setActiveContextMenu(null);
      refreshDirectory();
    } catch (err) {
      setUploadItem(prev => prev && { ...prev, phase: "cancelFailed" });
      setErrorMessage(err.response?.data?.error || "Upload stopped. Retry cancellation to finish cleanup.");
    }
  }

  async function confirmDelete(item) {
    try {
      if (item.isDirectory) {
        await deleteDirectory(item.id);
      } else {
        await deleteFile(item.id);
      }
      setStorageVersion((version) => version + 1);
      setDeleteItem(null);
      refreshDirectory();
    } catch (err) {
      setErrorMessage(err.response?.data?.error || err.message);
    }
  }

  async function handleCreateDirectory(e) {
    e.preventDefault();
    try {
      await createDirectory(dirId, newDirname);
      setNewDirname("New Folder");
      setShowCreateDirModal(false);
      refreshDirectory();
    } catch (err) {
      setErrorMessage(err.response?.data?.error || err.message);
    }
  }

  function openRenameModal(type, id, currentName) {
    setRenameType(type);
    setRenameId(id);
    setRenameValue(currentName);
    setShowRenameModal(true);
  }

  async function handleRenameSubmit(e) {
    e.preventDefault();
    try {
      if (renameType === "file") await renameFile(renameId, renameValue);
      else await renameDirectory(renameId, renameValue);

      setShowRenameModal(false);
      setRenameValue("");
      setRenameType(null);
      setRenameId(null);
      refreshDirectory();
    } catch (err) {
      setErrorMessage(err.response?.data?.error || err.message);
    }
  }

  useEffect(() => {
    const handleDocumentClick = () => setActiveContextMenu(null);
    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, []);

  const combinedItems = [
    ...(current?.folders || []).map((d) => ({ ...d, isDirectory: true })),
    ...(uploadItem && uploadItem.parentDirId === dirId
      ? [{ ...uploadItem, isDirectory: false }]
      : []),
    ...(current?.files || []).map((f) => ({ ...f, isDirectory: false })),
  ];

  // For compatibility with children expecting these values:
  const isUploading = !!uploadItem?.isUploading;
  const progressMap = uploadItem ? { [uploadItem.id]: uploadItem.progress || 0 } : {};

  return (
    <DirectoryContext.Provider
      value={{
        handleRowClick,
        activeContextMenu,
        handleContextMenu: (e, id) => {
          e.stopPropagation();
          e.preventDefault();
          setActiveContextMenu((prev) => (prev === id ? null : id));
        },
        getFileIcon,
        isUploading,
        progressMap,
        handleCancelUpload,
        setDeleteItem,
        openRenameModal,
        openDetailsPopup,
      }}
    >
      <main className="min-h-screen bg-[#f7f5ef] px-page-gutter pb-20 text-[#202e28]">
        <div className="m-auto max-w-page">
          <DirectoryHeader
            directoryName={directoryName}
            loadingPath={!current}
            insideFolder={Boolean(dirId)}
            storageVersion={storageVersion}
            onCreateFolderClick={() => setShowCreateDirModal(true)}
            onUploadFilesClick={() => fileInputRef.current.click()}
            fileInputRef={fileInputRef}
            handleFileSelect={handleFileSelect}
            disabled={accessDenied}
            breadcrumbs={current?.breadcrumbs ?? []}
          />

          {errorMessage && errorMessage !== inaccessibleDirectory && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-sm font-medium text-rose-700">
              {errorMessage}
            </div>
          )}

          {showCreateDirModal && (
            <CreateDirectoryModal
              newDirname={newDirname}
              setNewDirname={setNewDirname}
              onClose={() => setShowCreateDirModal(false)}
              onCreateDirectory={handleCreateDirectory}
            />
          )}

          {showRenameModal && (
            <RenameModal
              renameType={renameType}
              renameValue={renameValue}
              setRenameValue={setRenameValue}
              onClose={() => setShowRenameModal(false)}
              onRenameSubmit={handleRenameSubmit}
            />
          )}

          {detailsItem && <DetailsPopup item={detailsItem} onClose={closeDetailsPopup} />}

          {!current ? (
            <LoadingIndicator label="Loading your files…" className="min-h-56" />
          ) : accessDenied ? (
            <p className="mt-16 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center text-sm text-slate-500">
              {inaccessibleDirectory}
            </p>
          ) : loadFailed ? null : combinedItems.length === 0 ? (
            <section className="my-7 grid justify-items-center rounded-sm border border-[#d6d6ca] bg-[#fbfaf5] px-4.5 py-15.5 text-center">
              <span
                className="relative mt-3.5 mb-5.5] block h-10.5 w-17 rotate-[-7deg] rounded-[3px] bg-[#b59b60] before:absolute before:-top-1.5 before:left-0 before:h-2.5 before:w-7.25 before:rounded-[3px] before:bg-inherit after:absolute after:inset-[7px_-2px_-2px_1px] after:-skew-x-6 after:rounded-[3px] after:bg-[linear-gradient(135deg,#eadab3,#d4b781)]"
                aria-hidden="true"
              >
                <i className="absolute inset-[2px_5px] rotate-[4deg] border border-[#b9b5a4] bg-[#fffdf6]" />
              </span>
              <h2 className="font-[Georgia,'Times_New_Roman',serif] font-normal tracking-[-.055em] text-[clamp(28px,3vw,38px)]">
                {dirId ? "This folder is empty" : "Your library is empty"}
              </h2>
              <p className="mt-1 text-[14px] text-[#566259]">
                Upload your first file or create a folder to get started.
              </p>
            </section>
          ) : (
            <DirectoryList items={combinedItems} />
          )}

          {deleteItem && (
            <ConfirmDeleteModal
              item={deleteItem}
              onConfirm={confirmDelete}
              onCancel={() => setDeleteItem(null)}
            />
          )}
        </div>
      </main>
    </DirectoryContext.Provider>
  );
}

export default DirectoryView;
