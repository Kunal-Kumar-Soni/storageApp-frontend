import { useEffect, useState } from "react";
import { fetchUser } from "../api/userApi";

let sessionRequest;

function checkSession() {
  if (!sessionRequest) {
    sessionRequest = fetchUser()
      .catch(() => null)
      .finally(() => { sessionRequest = undefined; });
  }
  return sessionRequest;
}

export default function useCurrentUser() {
  const [session, setSession] = useState({ user: null, isLoading: true });

  useEffect(() => {
    let active = true;
    checkSession().then((user) => {
      if (active) setSession({ user, isLoading: false });
    });
    return () => { active = false; };
  }, []);

  return session;
}
