import { createBrowserRouter, Navigate, RouterProvider, useLocation } from "react-router-dom";
import DirectoryView from "./DirectoryView";
import Register from "./Register";
import Login from "./Login";
import UsersPage from "./UsersPage";
import Plans, { PlansScreen } from "./Plans";
import { loadPlanMembership } from "./api/subscription";
import Home from "./Home";
import TrashPage from "./TrashPage";
import NotFound from "./NotFound";

const dashboardPages = [
  { path: "users", element: <UsersPage /> },
  { path: "directory/:dirId", element: <DirectoryView /> },
  {
    path: "plans",
    loader: loadPlanMembership,
    hydrateFallbackElement: <PlansScreen />,
    element: <Plans />,
  },
];

function LegacyRedirect({ to }) {
  const { pathname, search, hash, state } = useLocation();
  return <Navigate replace to={{ pathname: to ?? `/dashboard${pathname}`, search, hash }} state={state} />;
}

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/dashboard/login", element: <LegacyRedirect to="/login" /> },
  { path: "/dashboard/register", element: <LegacyRedirect to="/register" /> },
  {
    path: "/dashboard",
    children: [
      { index: true, element: <DirectoryView /> },
      { path: "trash", element: <TrashPage /> },
      ...dashboardPages,
    ],
  },
  ...dashboardPages.map(({ path }) => ({ path, element: <LegacyRedirect /> })),
  { path: "*", element: <NotFound /> },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
