import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiLogOut, FiTrash2 } from "react-icons/fi";
import { fetchAllUsers, fetchUser, deleteUserById, logoutUserById } from "./api/userApi";
import BrandMark from "./components/BrandMark";
import LoadingIndicator from "./components/LoadingIndicator";
const memberLabel = "text-[.68rem] font-bold tracking-[.16em] text-[#77643b] uppercase";
const memberAction =
  "inline-flex cursor-pointer items-center gap-[.45rem] rounded-[.45rem] border border-[#cdcebf] px-[.7rem] py-[.56rem] text-[.79rem] font-[550] enabled:hover:bg-[#f0f0e6] disabled:cursor-default disabled:opacity-[.42]";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState(null);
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

  const updateMember = async (user, action) => {
    const deleting = action === "delete";
    if (!confirm(deleting ? `Delete the account for ${user.email}?` : `Log out ${user.email}?`))
      return;
    setError("");
    setPendingAction({ id: user.id, action });
    try {
      if (deleting) await deleteUserById(user.id);
      else await logoutUserById(user.id);
      setUsers(await fetchAllUsers());
    } catch (err) {
      handleError(err, "The member directory could not be updated.");
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f4ec] px-[clamp(1rem,5vw,5rem)] pb-16 text-[#1b332b]">
      <div className="m-auto max-w-312">
        <nav
          className="flex min-h-20 items-center justify-between gap-5 border-b border-[#cfcfc0]"
          aria-label="Main navigation"
        >
          <Link
            to="/"
            className="font-[Georgia,serif] text-[clamp(1.25rem,2vw,1.6rem)] leading-[normal] font-semibold tracking-[-.065em] inline-flex items-center gap-[.65rem]"
          >
            <BrandMark />
            StorageApp
          </Link>
          <Link
            to="/drive"
            className="inline-flex items-center gap-[.65rem] text-[.85rem] font-semibold hover:underline"
          >
            <FiArrowLeft /> Back to drive
          </Link>
        </nav>
        <header className="flex items-end justify-between gap-5 py-[clamp(2.5rem,6vw,5.75rem)] [@media(max-width:700px)]:flex-wrap [@media(max-width:700px)]:items-start">
          <div>
            <p className={memberLabel}>Administration</p>
            <h1 className="mt-[.85rem] font-[Georgia,serif] text-[clamp(3rem,7vw,6.25rem)] leading-[1.05] font-normal tracking-[-.065em]">
              Member directory<span className="text-[#a18143]">.</span>
            </h1>
          </div>
          {currentUser && (
            <div className="min-w-36 max-w-[40%] border-l-2 border-[#b19b69] pl-4 wrap-anywhere [@media(max-width:700px)]:max-w-full">
              <span className={memberLabel}>{currentUser.role}</span>
              <strong className="mt-1 block font-semibold">{currentUser.name}</strong>
            </div>
          )}
        </header>
        {error && (
          <p role="alert" className="mb-4 bg-[#f4e5da] p-4 text-[#873e2e]">
            {error}
          </p>
        )}
        {isLoading ? (
          <LoadingIndicator label="Loading members…" />
        ) : (
          currentUser && (
            <section
              className="overflow-hidden rounded-[.9rem] border border-[#d6d5c7] bg-[#fffdf7]"
              aria-labelledby="register-title"
            >
              <div className="flex items-center justify-between gap-5 bg-[#1b382e] px-[clamp(1rem,3vw,2.25rem)] py-[1.4rem] text-[#f7f3e6]">
                <h2
                  id="register-title"
                  className="flex items-center gap-[.7rem] font-[Georgia,serif] text-[1.65rem] leading-[1.05] font-normal"
                >
                  All members{" "}
                  <small className="rounded-4xl border border-[#72867a] px-2 py-[.2rem] font-[system-ui] text-[.72rem] leading-[normal] font-semibold">
                    {users.length}
                  </small>
                </h2>
                <span className="text-[.8rem] text-[#cee1cf]">
                  {users.filter((member) => member.isLoggedIn).length} logged in
                </span>
              </div>
              {users.length ? (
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
                        aria-busy={pendingAction?.id === user.id}
                      >
                        <button
                          className={memberAction}
                          onClick={() => updateMember(user, "logout")}
                          disabled={!user.isLoggedIn || pendingAction !== null}
                          aria-label={`Log out ${user.email}`}
                        >
                          <FiLogOut />{" "}
                          {pendingAction?.id === user.id && pendingAction.action === "logout"
                            ? "Logging out…"
                            : "Log out"}
                        </button>
                        {currentUser.role === "Admin" && (
                          <button
                            className={`${memberAction} text-[#893a2e]`}
                            onClick={() => updateMember(user, "delete")}
                            disabled={user.email === currentUser.email || pendingAction !== null}
                            aria-label={`Delete ${user.email}`}
                          >
                            <FiTrash2 />{" "}
                            {pendingAction?.id === user.id && pendingAction.action === "delete"
                              ? "Deleting…"
                              : "Delete"}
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
          )
        )}
      </div>
    </main>
  );
}
