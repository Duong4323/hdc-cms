import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, Select, notification, Popconfirm, Tag } from "antd";
import {
  getAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
} from "../../services/user";
import "./AccountManagement.css";
const { Option } = Select;

const AccountManagement = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingAccount, setEditingAccount] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const data = await getAccounts();
      setAccounts(data);
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleSubmit = async (values) => {
    try {
      if (editingAccount) {
        await updateAccount(editingAccount._id, values);
        notification.success({ message: "Cập nhật thành công" });
      } else {
        await createAccount(values);
        notification.success({ message: "Tạo tài khoản thành công" });
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingAccount(null);
      fetchAccounts();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleEdit = (record) => {
    setEditingAccount(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteAccount(id);
      notification.success({ message: "Xóa thành công" });
      fetchAccounts();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "_id",
      key: "_id",
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
    },
    { title: "Name", dataIndex: "email", key: "email" },
    { title: "Số điện thoại", dataIndex: "phone", key: "phone" },
    {
      title: "Type",
      dataIndex: "role",
      key: "role",
      render: (role) => (role === 1 ? "Admin" : "CSKH"),
    },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <>
          <Button
            type="link"
            onClick={() => handleEdit(record)}
            style={{ marginRight: 8 }}
          >
            Chỉnh sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc muốn xóa?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger>
              Xoá
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ margin: 0 }}>Danh sách thành viên</h2>
      <Button
        type="primary"
        onClick={() => {
          setIsModalVisible(true);
          form.resetFields();
          setEditingAccount(null);
        }}
        style={{ margin: "16px 0" }}
      >
        Tạo tài khoản
      </Button>
      <Table
        dataSource={accounts}
        columns={columns}
        rowKey="_id"
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: accounts.length,
          onChange: (page) => setCurrentPage(page),
          showSizeChanger: false,
        }}
      />
      <Modal
        title={editingAccount ? "Chỉnh sửa tài khoản" : "Tạo tài khoản"}
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: "Vui lòng nhập email!" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Số điện thoại"
            rules={[{ required: true, message: "Vui lòng nhập số điện thoại!" }]}
          >
            <Input />
          </Form.Item>
          {!editingAccount && (
            <Form.Item
              name="password"
              label="Mật khẩu"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
            >
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item
            name="role"
            label="Vai trò"
            rules={[{ required: true, message: "Vui lòng chọn vai trò!" }]}
          >
            <Select>
              <Option value={1}>Admin</Option>
              <Option value={2}>CSKH</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AccountManagement;