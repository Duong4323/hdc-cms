import React from "react";
import { Layout, Menu, Button } from "antd";
import { Link, Outlet, useNavigate } from "react-router-dom";
import {
  DashboardOutlined,
  UserOutlined,
  CarOutlined,
} from "@ant-design/icons";

const { Header, Sider, Content, Footer } = Layout;
const ReceptionistLayout = () => {
    const navigate = useNavigate();
    const handleLogout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      navigate("/");
    };
  
    return (
      <Layout style={{ minHeight: "100vh" }}>
        <Sider width={200} theme="dark">
          <div style={{ padding: "16px", textAlign: "center", color: "white" }}>
            <h2 style={{ color: "white" }}>Quản lý phòng khám</h2>
          </div>
          <Menu theme="dark" mode="inline" defaultSelectedKeys={["1"]}>
            <Menu.Item key="1" icon={<DashboardOutlined />}>
              <Link to="/reception">Trang chủ</Link>
            </Menu.Item>
            <Menu.Item key="2" icon={<CarOutlined />}>
              <Link to="/reception/appointments">Lịch hẹn</Link>
            </Menu.Item>
            <Menu.Item key="3" icon={<UserOutlined />}>
              <Link to="/reception/customer">Khách hàng</Link>
            </Menu.Item>
            <Menu.Item key="4" icon={<UserOutlined />}>
              <Link to="/reception/doctor">Bác sĩ</Link>
            </Menu.Item>
          </Menu>
        </Sider>
  
        <Layout>
          <Header style={{ background: "#fff", padding: "0 16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0 }}>Reception Dashboard</h2>
              <Button type="primary" onClick={handleLogout}>Đăng xuất</Button>
            </div>
          </Header>
          <Content style={{ margin: "16px", background: "#fff", padding: 24, minHeight: 280 }}>
            <Outlet />
          </Content>
          <Footer style={{ textAlign: "center" }}>Quản lý phòng khám - Lễ tân</Footer>
        </Layout>
      </Layout>
    );
  };
  
  export default ReceptionistLayout;
  