import { useState, useEffect, useRef } from "react";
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
  FiLogOut,
} from "react-icons/fi";
import { formatSize } from "../../utils/formatSize";
import UserAvatar from "./UserAvatar";
import BrandMark from "./BrandMark";

const accountMenuLink =
  "flex w-full cursor-pointer items-center justify-between rounded-[5px] px-2.5 py-2 text-[14px] hover:bg-[#eeefe6]";
const actionButton =
  "flex cursor-pointer items-center gap-2 rounded-md px-4 py-2.5 text-[13px] font-[650] disabled:cursor-default disabled:opacity-55";

function DirectoryHeader({
  directoryName,
  insideFolder,
  onCreateFolderClick,
  onUploadFilesClick,
  fileInputRef,
  handleFileSelect,
  storageVersion,
  disabled = false,
}) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState("Guest User");
  const [userEmail, setUserEmail] = useState("guest@example.com");
  const [maxStorageInBytes, setMaxStorageInBytes] = useState(1024 ** 3);
  const [usedStorageInBytes, setUsedStorageInBytes] = useState(0);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  async function loadUser() {
    setIsLoadingUser(true);
    try {
      const user = await fetchUser();
      setUserName(user.name);
      setUserEmail(user.email);
      setMaxStorageInBytes(user.maxStorageInBytes);
      setUsedStorageInBytes(user.usedStorageInBytes);
      // setUserPicture(user.picture);
      setLoggedIn(true);
    } catch (err) {
      console.log("Load User Error:", err);
      setLoggedIn(false);
      setUserName("Guest User");
      setUserEmail("guest@example.com");
    } finally {
      setIsLoadingUser(false);
    }
  }

  useEffect(() => {
    loadUser();
  }, [storageVersion]);

  const handleUserIconClick = () => {
    setShowUserMenu((prev) => !prev);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      setLoggedIn(false);
      setUserName("Guest User");
      setUserEmail("guest@example.com");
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
      setLoggedIn(false);
      setUserName("Guest User");
      setUserEmail("guest@example.com");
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

  const usagePercent =
    maxStorageInBytes > 0
      ? Math.min(100, Math.round((usedStorageInBytes / maxStorageInBytes) * 100))
      : 0;

  return (
    <header>
      <div className="flex items-center justify-between gap-3 border-b border-[#d6d6ca] py-5">
        <Link
          to="/"
          className="font-[Georgia,serif] text-[clamp(1.25rem,2vw,1.6rem)] leading-[normal] font-semibold tracking-[-.065em] flex items-center gap-2.5"
        >
          <BrandMark className="h-9 w-9" /> StorageApp
        </Link>
        <div
          className="relative flex items-center gap-4.5 [@media(max-width:700px)]:gap-2.25"
          ref={userMenuRef}
        >
          <Link
            className="flex items-center gap-1.5 text-[13px] font-semibold hover:underline"
            to="/plans"
          >
            Storage plans <FiArrowUpRight />
          </Link>
          <button
            className="flex min-h-9.5 cursor-pointer items-center gap-1.25 rounded-[28px] border border-[#d6d6ca] bg-[#fffdf7] py-1 pr-2 pl-1.25"
            onClick={handleUserIconClick}
            aria-label="Account options"
            aria-expanded={showUserMenu}
          >
            {loggedIn ? <UserAvatar name={userName} className="h-8 w-8" /> : <FaUser />}
            <FiChevronDown />
          </button>
          {showUserMenu && (
            <div
              className="absolute top-[calc(100%+8px)] right-0 z-20 w-[min(270px,85vw)] rounded-[10px] border border-[#d6d6ca] bg-[#fffdf8] p-2 shadow-[0_12px_35px_#173d3220]"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setShowUserMenu(false);
                  userMenuRef.current?.querySelector("button")?.focus();
                }
              }}
            >
              {loggedIn ? (
                <>
                  <div className="mb-1.25 border-b border-[#d6d6ca] px-2.5 pt-2.25 pb-3.5 wrap-anywhere">
                    <strong>{userName}</strong>
                    <small className="block text-[#57675e]">{userEmail}</small>
                  </div>
                  <Link className={accountMenuLink} to="/plans">
                    Get more storage <FiArrowUpRight />
                  </Link>
                  <button className={accountMenuLink} onClick={handleLogout}>
                    Log out <FiLogOut />
                  </button>
                  <button className={accountMenuLink} onClick={handleLogoutAll}>
                    Log out all devices <FiLogOut />
                  </button>
                </>
              ) : (
                <Link className={accountMenuLink} to="/login">
                  Log in <FiArrowUpRight />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 py-4">
        <nav aria-label="Breadcrumb" className="min-w-0 text-sm text-[#57675e]">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link className="hover:underline" to="/drive">My workspace</Link></li>
            <li className="flex items-center gap-2">
              <FiChevronRight aria-hidden="true" />
              <span aria-current={insideFolder ? undefined : "page"}>Library</span>
            </li>
            {insideFolder && (
              <li className="flex min-w-0 items-center gap-2 font-semibold text-[#173d32]">
                <FiChevronRight className="shrink-0" aria-hidden="true" />
                <span className="truncate" aria-current="page">{directoryName}</span>
              </li>
            )}
          </ol>
        </nav>
        <button type="button" disabled className="flex shrink-0 items-center gap-2 rounded-md border border-[#d6d6ca] px-3 py-2 text-sm text-[#57675e]">
          <FiTrash2 aria-hidden="true" /> Trash bin
        </button>
      </div>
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
        {loggedIn && (
          <div className="flex-[0_0_min(27%,255px)] rounded-md border border-[#71816b] bg-[#13372e] px-4.75 py-4 text-[#f8efdd] [@media(max-width:700px)]:flex-[0_1_auto]">
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <span>Storage used</span>
              <strong className="text-[#d7bc82]">{usagePercent}%</strong>
            </div>
            <div
              className="mt-2.5 mb-1.25 h-1.25 overflow-hidden rounded-sm bg-[#415a49]"
              role="meter"
              aria-label="Storage used"
              aria-valuenow={usagePercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span className="block h-full bg-[#d7bc82]" style={{ width: usagePercent + "%" }} />
            </div>
            <small className="text-[11px] tabular-nums">
              {isLoadingUser
                ? "Loading storage…"
                : `${formatSize(usedStorageInBytes)} of ${formatSize(maxStorageInBytes)}`}
            </small>
          </div>
        )}
      </div>
    </header>
  );
}

export default DirectoryHeader;
