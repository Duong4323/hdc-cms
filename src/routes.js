import { lazy } from "react";
import Roles from "./roles";

// Định nghĩa các component với lazy loading
const routes = [
  // Routes dành cho Admin
  {
    path: "/admin/users",
    name: <span style={{ color: "black", fontFamily: 'Quicksand' }}>Quản lý tài khoản</span>,
    component: lazy(() => import("./views/user/user")),
    permission: [Roles.ADMIN],
    exact: true,
  },
  {
    path: "/admin",
    name: <span style={{ color: "black", fontFamily: 'Quicksand' }}>Dashboard</span>,
    component: lazy(() => import("./views/user/dashboard")),
    permission: [Roles.ADMIN],
    exact: true,
  },
  {
    path: "/reception",
    name: <span style={{ color: "black", fontFamily: 'Quicksand' }}>Dashboard</span>,
    component: lazy(() => import("./views/user/dashboard")),
    permission: [Roles.RECEPTIONIST],
    exact: true,
  },
  {
    path: "/reception/customer",
    name: <span style={{ color: "black", fontFamily: 'Quicksand' }}>Quản lý khách hàng</span>,
    component: lazy(() => import("./views/customer/customer")),
    permission: [Roles.RECEPTIONIST],
    exact: true,
  },
  {
    path: "/reception/customer",
    name: <span style={{ color: "black", fontFamily: 'Quicksand' }}>Quản lý khách hàng</span>,
    component: lazy(() => import("./views/customer/customer")),
    permission: [Roles.RECEPTIONIST],
    exact: true,
  },
  {
    path: "/customer/:customer_id",
    name: <span style={{ color: "black", fontFamily: 'Quicksand' }}>Quản lý khách hàng</span>,
    component: lazy(() => import("./views/customer/CustomerDetail")),
    permission: [Roles.RECEPTIONIST],
    exact: true,
  },
  {
    path: "/reception/doctor",
    name: <span style={{ color: "black", fontFamily: 'Quicksand' }}>Quản lý bác sĩ</span>,
    component: lazy(() => import("./views/doctor/doctor")),
    permission: [Roles.RECEPTIONIST],
    exact: true,
  },
  {
    path: "/reception/appointments",
    name: <span style={{ color: "black", fontFamily: 'Quicksand' }}>Quản lý bác sĩ</span>,
    component: lazy(() => import("./views/appoitment/appoitment")),
    permission: [Roles.RECEPTIONIST],
    exact: true,
  },
];

export default routes;