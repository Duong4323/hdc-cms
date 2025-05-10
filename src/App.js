import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import routes from "./routes";

const Login = lazy(() => import("./views/login/login"));
const AdminLayout = lazy(() => import("./layout/AdminLayout"));
const ReceptionistLayout = lazy(() => import("./layout/ReceptionistLayout"));

const loading = (
  <div className="pt-3 text-center">
    <div className="sk-spinner sk-spinner-pulse"></div>
  </div>
);

function App() {
  const role = Number(localStorage.getItem("role"));

  // Tách các route theo vai trò
  const adminRoutes = routes.filter((r) => r.permission.includes(1));
  const receptionRoutes = routes.filter((r) => r.permission.includes(2));

  return (
    <BrowserRouter>
      <Suspense fallback={loading}>
        <Routes>
          <Route path="/" element={<Login />} />

          {/* Admin Layout */}
          {role === 1 && (
            <Route element={<AdminLayout />}>
              {adminRoutes.map((route, index) => {
                const Component = route.component;
                return (
                  <Route
                    key={index}
                    path={route.path}
                    element={<Component />}
                    exact={route.exact}
                  />
                );
              })}
            </Route>
          )}

          {/* Receptionist Layout */}
          {role === 2 && (
            <Route element={<ReceptionistLayout />}>
              {receptionRoutes.map((route, index) => {
                const Component = route.component;
                return (
                  <Route
                    key={index}
                    path={route.path}
                    element={<Component />}
                    exact={route.exact}
                  />
                );
              })}
            </Route>
          )}

          {/* Trường hợp không đúng role */}
          {(role !== 1 && role !== 2) && (
            <Route path="*" element={<Navigate to="/login" replace />} />
          )}

          {/* Trang không tồn tại */}
          <Route path="*" element={<div>Trang không tồn tại</div>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
