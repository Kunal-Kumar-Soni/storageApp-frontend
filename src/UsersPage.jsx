import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiLogOut, FiTrash2, FiX } from "react-icons/fi";
import { fetchAllUsers, fetchUser, deleteUserById, logoutUserById } from "./api/userApi";
import AppNavbar from "./components/AppNavbar";
import LoadingIndicator from "./components/LoadingIndicator";
import MemberActionDialog from "./components/MemberActionDialog";
const memberLabel = "text-[.68rem] font-bold tracking-[.16em] text-[#77643b] uppercase";
const memberAction =
  "inline-flex cursor-pointer items-center gap-[.45rem] rounded-[.45rem] border border-[#cdcebf] px-[.7rem] py-[.56rem] text-[.79rem] font-[550] enabled:hover:bg-[#f0f0e6] disabled:cursor-default disabled:opacity-[.42]";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selection, setSelection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const directoryTitle = useRef(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleError = useCallback(
    (err, message) => {
      if (err.response?.status === 403) navigate("/");
      else if (err.response?.status === 401) navigate("/login");
      else setError(message);
    },
    [navigate],
  );

  useEffect(() => {
    let active = true;
    Promise.all([fetchAllUsers(), fetchUser()])
      .then(([members, user]) => {
        if (active) {
          setUsers(members);
          setCurrentUser(user);
        }
      })
      .catch((err) => active && handleError(err, "The member directory could not be loaded."))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [handleError]);

  useEffect(() => {
    if (notice) directoryTitle.current?.focus({ preventScroll: true });
  }, [notice]);

  const chooseAction = (user, action) => {
    setActionError("");
    setNotice("");
    setSelection({ user, action });
  };

  const updateMember = async () => {
    if (!selection || busy) return;
    const { user, action } = selection;
    const deleting = action === "delete";
    setError("");
    setActionError("");
    setBusy(true);
    try {
      if (deleting) await deleteUserById(user.id);
      else await logoutUserById(user.id);
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) handleError(err);
      else setActionError(deleting ? "Couldn’t delete this account. Please try again." : "Couldn’t log out this member. Please try again.");
      setBusy(false);
      return;
    }

    setSelection(null);
    if (!deleting && user.email === currentUser.email) {
      navigate("/login", { replace: true });
      return;
    }
    setUsers((members) => deleting
      ? members.filter((member) => member.id !== user.id)
      : members.map((member) => member.id === user.id ? { ...member, isLoggedIn: false } : member));
    setNotice(deleting ? `Account deleted for ${user.email}.` : `${user.email} has been logged out.`);
    try {
      setUsers(await fetchAllUsers());
    } catch (err) {
      handleError(err, "The action succeeded, but the directory couldn’t be refreshed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f4ec] px-page-gutter pb-16 text-[#1b332b]">
      <div className="m-auto max-w-page">
        <AppNavbar>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-[.65rem] text-[.85rem] font-semibold hover:underline"
          >
            <FiArrowLeft /> Back to drive
          </Link>
        </AppNavbar>
        <header className="flex items-end justify-between gap-5 py-[clamp(2.5rem,6vw,5.75rem)] [@media(max-width:700px)]:flex-wrap [@media(max-width:700px)]:items-start">
          <div>
            <p className={memberLabel}>Administration</p>
            <h1 className="mt-[.85rem] font-[Georgia,serif] text-[clamp(3rem,7vw,6.25rem)] leading-[1.05] font-normal tracking-[-.065em]">
              Member directory<span className="text-[#a18143]">.</span>
            </h1>
          </div>
          {(isLoading || currentUser) && (
            <div
              aria-hidden={isLoading}
              className="min-h-13 min-w-36 max-w-[40%] border-l-2 border-[#b19b69] pl-4 wrap-anywhere aria-hidden:invisible [@media(max-width:700px)]:max-w-full"
            >
              <span className={memberLabel}>{currentUser?.role}</span>
              <strong className="mt-1 block font-semibold">{currentUser?.name}</strong>
            </div>
          )}
        </header>
        {error && (
          <p role="alert" className="mb-4 bg-[#f4e5da] p-4 text-[#873e2e]">
            {error}
          </p>
        )}
        {(isLoading || currentUser) && (
          <section
            className="overflow-hidden rounded-[.9rem] border border-[#d6d5c7] bg-[#fffdf7]"
            aria-labelledby="register-title"
          >
            <div className="flex items-center justify-between gap-5 bg-[#1b382e] px-[clamp(1rem,3vw,2.25rem)] py-[1.4rem] text-[#f7f3e6]">
              <h2
                id="register-title"
                ref={directoryTitle}
                tabIndex={-1}
                className="flex items-center gap-[.7rem] font-[Georgia,serif] text-[1.65rem] leading-[1.05] font-normal"
              >
                All members{" "}
                {!isLoading && (
                  <small className="rounded-4xl border border-[#72867a] px-2 py-[.2rem] font-[system-ui] text-[.72rem] leading-[normal] font-semibold">
                    {users.length}
                  </small>
                )}
              </h2>
              {!isLoading && (
                <span className="text-[.8rem] text-[#cee1cf]">
                  {users.filter((member) => member.isLoggedIn).length} logged in
                </span>
              )}
            </div>
            {isLoading ? (
              <LoadingIndicator label="Loading members…" className="min-h-40" />
            ) : users.length ? (
              <ul>
                {users.map((user) => (
                  <li
                    key={user.id}
                    className="group grid grid-cols-[minmax(0,1fr)_minmax(6rem,.3fr)_auto] items-center gap-4 border-[#e2e1d7] px-[clamp(1rem,3vw,2.25rem)] py-[1.2rem] not-first:border-t [@media(max-width:700px)]:grid-cols-[minmax(0,1fr)_auto]"
                  >
                    <div className="flex items-center gap-[.85rem] wrap-anywhere">
                      <span
                        className="grid h-[2.7rem] flex-[0_0_2.7rem] place-items-center rounded-full bg-[#e3eadc] font-[Georgia,serif] text-[1.4rem] leading-[normal] text-[#304d3d] uppercase italic group-even:bg-[#eee4d3] group-even:text-[#785c34]"
                        aria-hidden="true"
                      >
                        {(user.name || user.email || "?").trim().slice(0, 1)}
                      </span>
                      <div>
                        <h3 className="font-[650]">{user.name}</h3>
                        <p className="text-[.83rem] text-[#62695d]">{user.email}</p>
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-[.45rem] text-[.83rem] text-[#62695d] before:size-[.45rem] before:flex-none before:rounded-full before:bg-[#9e9e91] data-[active=true]:before:bg-[#398158]"
                      data-active={Boolean(user.isLoggedIn)}
                    >
                      {user.isLoggedIn ? "Logged in" : "Logged out"}
                    </span>
                    <div
                      className="flex items-center gap-2 [@media(max-width:700px)]:col-span-full"
                      aria-busy={busy && selection?.user.id === user.id}
                    >
                      <button
                        className={memberAction}
                        onClick={() => chooseAction(user, "logout")}
                        disabled={!user.isLoggedIn || busy}
                        aria-label={`Log out ${user.email}`}
                      >
                        <FiLogOut aria-hidden="true" /> Log out
                      </button>
                      {currentUser.role === "Admin" && (
                        <button
                          className={`${memberAction} text-[#893a2e]`}
                          onClick={() => chooseAction(user, "delete")}
                          disabled={user.email === currentUser.email || busy}
                          aria-label={`Delete ${user.email}`}
                        >
                          <FiTrash2 aria-hidden="true" /> Delete
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-8">No members yet.</p>
            )}
          </section>
        )}
        {selection && (
          <MemberActionDialog
            selection={selection}
            isSelf={selection.user.email === currentUser.email}
            busy={busy}
            error={actionError}
            onCancel={() => { if (!busy) setSelection(null); }}
            onConfirm={updateMember}
          />
        )}
        {notice && (
          <div className="fixed inset-x-4 bottom-4 z-10 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl border border-[#45614e] bg-[#203d30] py-2 pr-2 pl-4 text-[#fcf7e9] shadow-[0_8px_30px_#183a3029] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-sm">
            <FiCheck aria-hidden="true" className="size-5 shrink-0 text-[#e4cb8e]" />
            <span role="status" className="text-sm leading-5 wrap-anywhere">{notice}</span>
            <button type="button" aria-label="Dismiss notification" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-white/10" onClick={() => {
              setNotice("");
              directoryTitle.current?.focus({ preventScroll: true });
            }}>
              <FiX aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
