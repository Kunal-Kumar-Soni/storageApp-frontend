import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchUser, logoutUser, logoutAllSessions } from "../api/userApi";
import { FaUser } from "react-icons/fa";
import {
  FiArrowUpRight,
  FiChevronDown,
  FiChevronRight,
  FiFolderPlus,
  FiTrash2,
  FiUpload,
  FiUsers,
  FiLogOut,
  FiMonitor,
} from "react-icons/fi";
import { formatSize } from "../../utils/formatSize";
import UserAvatar from "./UserAvatar";
import AppNavbar from "./AppNavbar";

const sessionButton =
  "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-[#294437] transition-colors hover:bg-[#e8eddf] focus-visible:bg-[#e8eddf]";
const actionButton =
  "flex cursor-pointer items-center gap-2 rounded-md px-4 py-2.5 text-[13px] font-[650] disabled:cursor-default disabled:opacity-55";
const navLink =
  "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-2 text-sm font-medium text-[#526359] transition-colors hover:bg-[#e8eddf] hover:text-[#213b2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#345641]";

function DirectoryHeader({
  directoryName,
  onCreateFolderClick,
  onUploadFilesClick,
  fileInputRef,
  handleFileSelect,
  storageVersion,
  disabled = false,
  breadcrumbs,
  loadingPath,
  insideFolder,
}) {
  const trailRef = useRef(null);
  const currentFolderId = breadcrumbs.at(-1)?._id;
  useLayoutEffect(() => {
    const trail = trailRef.current;
    trail.scrollLeft = trail.scrollWidth;
  }, [currentFolderId]);

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [user, setUser] = useState(undefined);
  const isLoadingUser = user === undefined;
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetchUser()
      .then((data) => {
        if (active) setUser(data);
      })
      .catch((err) => {
        if (!active) return;
        const signedOut = [401, 403].includes(err.response?.status);
        setUser((previous) => (signedOut ? null : (previous ?? null)));
      });
    return () => {
      active = false;
    };
  }, [storageVersion]);

  const handleUserIconClick = () => {
    setShowUserMenu((prev) => !prev);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      setUser(null);
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setShowUserMenu(false);
    }
  };

  const handleLogoutAll = async () => {
    try {
      await logoutAllSessions();
      setUser(null);
      navigate("/login");
    } catch (err) {
      console.error("Logout all error:", err);
    } finally {
      setShowUserMenu(false);
    }
  };

  useEffect(() => {
    function handleDocumentClick(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleDocumentClick);
    return () => document.removeEventListener("mousedown", handleDocumentClick);
  }, []);

  const { maxStorageInBytes, usedStorageInBytes } = user || {};
  const usagePercent =
    maxStorageInBytes > 0
      ? Math.min(100, Math.round((usedStorageInBytes / maxStorageInBytes) * 100))
      : 0;

  return (
    <header>
      <AppNavbar>
        {(user?.role === "Admin" || user?.role === "Manager") && (
          <Link to="/dashboard/users" title="Members" className={navLink}>
            <FiUsers aria-hidden="true" className="size-4" />
            <span className="max-[480px]:sr-only">Members</span>
          </Link>
        )}
        <Link to="/dashboard/trash" title="Trash" className={navLink}>
          <FiTrash2 aria-hidden="true" className="size-4" />
          <span className="max-[480px]:sr-only">Trash</span>
        </Link>
        <div
          className="relative border-l border-[#d6d6ca] pl-3 max-[360px]:pl-1"
          ref={userMenuRef}
          onKeyDown={(event) => {
            if (event.key === "Escape" && showUserMenu) {
              setShowUserMenu(false);
              userMenuRef.current?.querySelector("button")?.focus();
            }
          }}
        >
          <button
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#d6d6ca] bg-[#f7f5ef] py-1 pr-3 pl-1 text-[13px] font-semibold text-[#294437] transition-colors hover:bg-[#eeefe6] aria-expanded:bg-[#e8eddf]"
            onClick={handleUserIconClick}
            disabled={isLoadingUser}
            aria-label="Account options"
            aria-controls={showUserMenu ? "profile-panel" : undefined}
            aria-expanded={showUserMenu}
          >
            {user ? (
              <UserAvatar
                name={user.name}
                picture={user.picture}
                className="size-8 rounded-full text-xs font-semibold"
              />
            ) : (
              <span
                className="grid size-8 place-items-center rounded-full bg-[#e8eddf]"
                aria-hidden="true"
              >
                {!isLoadingUser && <FaUser />}
              </span>
            )}
            <span className="hidden sm:inline">Account</span>
            <FiChevronDown
              aria-hidden="true"
              className={`size-3.5 motion-safe:transition-transform ${showUserMenu ? "rotate-180" : ""}`}
            />
          </button>
          {showUserMenu && (
            <div
              id="profile-panel"
              role="region"
              aria-label="Account options"
              className="absolute top-[calc(100%+10px)] right-0 z-20 max-h-[calc(100dvh-6rem)] w-[min(296px,calc(100vw-2rem))] overflow-x-hidden overflow-y-auto rounded-xl bg-[#f7f5ef] font-sans text-[#202e28] shadow-[0_12px_32px_-8px_#173d3229,0_2px_6px_#173d320f]"
            >
              {user ? (
                <>
                  <div className="mx-2 flex items-center gap-3 border-b border-[#d6d6ca] px-2.5 py-4">
                    <UserAvatar
                      name={user.name}
                      picture={user.picture}
                      className="size-9 rounded-full text-sm font-semibold"
                    />
                    <div className="min-w-0">
                      <strong className="block text-[15px] leading-5 font-semibold tracking-tight wrap-anywhere">
                        {user.name}
                      </strong>
                      <span className="mt-0.5 block text-xs leading-5 text-[#57675e] wrap-anywhere">
                        {user.email}
                      </span>
                    </div>
                  </div>
                  <div className="p-1.5">
                    <button
                      className={sessionButton}
                      onClick={handleLogout}
                      aria-label="Log out of this device"
                    >
                      <FiLogOut className="size-4 shrink-0 text-[#57675e]" aria-hidden="true" />
                      Log out of this device
                    </button>
                    <button
                      className={sessionButton}
                      onClick={handleLogoutAll}
                      aria-label="Log out of all devices"
                    >
                      <FiMonitor className="size-4 shrink-0 text-[#57675e]" aria-hidden="true" />
                      Log out of all devices
                    </button>
                  </div>
                </>
              ) : (
                <Link
                  className="m-1.5 flex min-h-11 items-center justify-between rounded-md px-3 text-sm font-medium hover:bg-[#e8eddf]"
                  to="/login"
                >
                  Log in <FiArrowUpRight aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
        </div>
      </AppNavbar>
      <nav aria-label="Breadcrumb" className="min-w-0 py-3 text-sm text-[#57675e]">
        <ol
          ref={trailRef}
          className="flex min-h-5 items-center gap-2 overflow-x-auto overscroll-x-contain whitespace-nowrap px-0.5 py-1 scrollbar-thin"
        >
          {loadingPath && (
            <li className="flex min-h-5 items-center gap-2">
              {insideFolder ? (
                <Link to="/dashboard" className="hover:underline">
                  My workspace
                </Link>
              ) : (
                <span aria-current="page" className="font-semibold text-[#173d32]">
                  My workspace
                </span>
              )}
              {insideFolder && (
                <>
                  <FiChevronRight aria-hidden="true" className="shrink-0" />
                  <span role="status" className="inline-flex items-center">
                    <span className="sr-only">Loading folder path…</span>
                    <span
                      aria-hidden="true"
                      className="h-2 w-16 overflow-hidden rounded-full bg-[#e2e5d9]"
                    >
                      <span className="block h-full w-1/3 rounded-full bg-[#b3bda9] motion-safe:animate-loading-sweep" />
                    </span>
                  </span>
                </>
              )}
            </li>
          )}
          {breadcrumbs.map((folder, index) => {
            const isRoot = folder.parentDirId === null;
            const isCurrent = index === breadcrumbs.length - 1;
            const label = isRoot ? "My workspace" : folder.name;
            const path = isRoot ? "/dashboard" : `/dashboard/directory/${folder._id}`;

            return (
              <li key={folder._id} className="flex shrink-0 items-center gap-2">
                {index > 0 && <FiChevronRight aria-hidden="true" className="shrink-0" />}

                {isCurrent ? (
                  <span
                    aria-current="page"
                    title={label}
                    className="max-w-[min(60vw,18rem)] truncate font-semibold text-[#173d32]"
                  >
                    {label}
                  </span>
                ) : (
                  <Link
                    to={path}
                    title={label}
                    className="max-w-[min(42vw,10rem)] truncate hover:underline"
                  >
                    {label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="relative isolate flex items-end justify-between gap-7.5 overflow-hidden rounded-[5px] bg-[#173d32] p-[clamp(25px,4vw,60px)] text-[#fff7e6] before:pointer-events-none before:absolute before:top-[-75%] before:right-[-15%] before:-z-1 before:h-[250%] before:w-[68%] before:rotate-[-24deg] before:bg-[repeating-radial-gradient(ellipse_at_94%_50%,transparent_0_12px,#c8bd8a30_13px_14px,transparent_15px_22px)] [@media(max-width:700px)]:flex-col [@media(max-width:700px)]:items-stretch [@media(max-width:700px)]:gap-5">
        <div className="min-w-0">
          <h1 className="mt-2.5 mb-6 text-[clamp(45px,5vw,78px)] leading-[1.1] wrap-anywhere font-[Georgia,'Times_New_Roman',serif] font-normal tracking-[-.055em]">
            {directoryName}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <button
              className={`${actionButton} bg-[#f8f0dd] text-[#173d32] enabled:hover:bg-[#fffaf0]`}
              onClick={onUploadFilesClick}
              disabled={disabled}
            >
              <FiUpload /> Upload file
            </button>
            <button
              className={`${actionButton} border border-[#97ab95] bg-[#173d32] text-[#fff7e6] enabled:hover:bg-[#284f41]`}
              onClick={onCreateFolderClick}
              disabled={disabled}
            >
              <FiFolderPlus /> New folder
            </button>
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />
          </div>
        </div>
        {(user || isLoadingUser) && (
          <div className="flex-[0_0_min(27%,255px)] rounded-md border border-[#71816b] bg-[#13372e] px-4.75 py-4 text-[#f8efdd] [@media(max-width:700px)]:flex-[0_1_auto]">
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <span>Storage used</span>
              <strong className="text-[#d7bc82]">{isLoadingUser ? "—" : `${usagePercent}%`}</strong>
            </div>
            <div
              className="mt-2.5 mb-1.25 h-1.25 overflow-hidden rounded-sm bg-[#415a49]"
              role={isLoadingUser ? undefined : "meter"}
              aria-hidden={isLoadingUser || undefined}
              aria-label="Storage used"
              aria-valuenow={usagePercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span
                className="block h-full bg-[#d7bc82] motion-safe:transition-[width] motion-safe:duration-300"
                style={{ width: usagePercent + "%" }}
              />
            </div>
            <small className="text-[11px] tabular-nums">
              {isLoadingUser ? (
                <span
                  aria-label="Loading storage"
                  className="inline-block h-1.5 w-24 rounded-full bg-[#425f4e] align-middle"
                />
              ) : (
                `${formatSize(usedStorageInBytes)} of ${formatSize(maxStorageInBytes)}`
              )}
            </small>
            <Link
              to="/dashboard/plans"
              className="mt-3 flex items-center justify-between border-t border-[#526b5c] pt-3 text-xs font-semibold text-[#ead5a5] hover:text-white"
            >
              Storage plans <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default DirectoryHeader;
