import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, notification, Popconfirm } from "antd";
import { Link } from "react-router-dom";
import { SearchOutlined } from "@ant-design/icons";
import { getCustomers, searchCustomers, createCustomer, updateCustomer, deleteCustomer } from "../../services/customer";
import "./CustomerManagement.css";

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [searchText, setSearchText] = useState("");


  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSubmit = async (values) => {
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer._id, values);
        notification.success({ message: "Cập nhật khách hàng thành công" });
      } else {
        await createCustomer(values);
        notification.success({ message: "Tạo khách hàng thành công" });
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingCustomer(null);
      fetchCustomers();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleEdit = (record) => {
    setEditingCustomer(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };
  const handleSearch = async (value) => {
    setSearchText(value);
    setLoading(true);
    try {
      if (value.trim()) {
        const results = await searchCustomers(value.trim());
        setCustomers(results);
      } else {
        fetchCustomers(); // Nếu rỗng thì load lại toàn bộ
      }
    } catch (err) {
      notification.error({ message: "Lỗi tìm kiếm", description: err.message });
    } finally {
      setLoading(false);
    }
  };
  

  const handleDelete = async (id) => {
    try {
      await deleteCustomer(id);
      notification.success({ message: "Xóa khách hàng thành công" });
      fetchCustomers();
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
    { title: "Tên", dataIndex: "name", key: "name" },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Số điện thoại", dataIndex: "phone", key: "phone" },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <>
          <Link to={`/customer/${record._id}`} style={{ marginRight: 8 }}>
            Chi tiết
          </Link>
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
      <h2 style={{ margin: 0 }}>Danh sách khách hàng</h2>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Button
          type="primary"
          onClick={() => {
            setIsModalVisible(true);
            form.resetFields();
            setEditingCustomer(null);
          }}
        >
          Tạo khách hàng
        </Button>

        <Input.Search
          placeholder="Tìm kiếm theo tên, email, SĐT..."
          enterButton={<SearchOutlined />}
          allowClear
          onSearch={handleSearch}
          style={{ maxWidth: 300 }}
        />
      </div>
      <Table
        dataSource={customers}
        columns={columns}
        rowKey="_id"
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: customers.length,
          onChange: (page) => setCurrentPage(page),
          showSizeChanger: false,
        }}
      />
      <Modal
        title={editingCustomer ? "Chỉnh sửa khách hàng" : "Tạo khách hàng"}
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên"
            rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
  name="email"
  label="Email"
  rules={[
    {
      type: "email",
      message: "Email không hợp lệ!",
    },
  ]}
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
        </Form>
      </Modal>
    </div>
  );
};

export default CustomerManagement;