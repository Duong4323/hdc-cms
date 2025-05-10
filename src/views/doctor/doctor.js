// DoctorManagement.js
import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, notification, Popconfirm } from "antd";
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "../../services/doctor";
import "./DoctorManagement.css";

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const data = await getCustomers();
      setDoctors(data);
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleSubmit = async (values) => {
    try {
      if (editingDoctor) {
        await updateCustomer(editingDoctor._id, values);
        notification.success({ message: "Cập nhật bác sĩ thành công" });
      } else {
        await createCustomer(values);
        notification.success({ message: "Tạo bác sĩ thành công" });
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingDoctor(null);
      fetchDoctors();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleEdit = (record) => {
    setEditingDoctor(record);
    form.setFieldsValue(record);
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteCustomer(id);
      notification.success({ message: "Xóa bác sĩ thành công" });
      fetchDoctors();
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
      <h2 style={{ margin: 0 }}>Danh sách bác sĩ</h2>
      <Button
        typecom
        type="primary"
        onClick={() => {
          setIsModalVisible(true);
          form.resetFields();
          setEditingDoctor(null);
        }}
        style={{ margin: "16px 0" }}
      >
        Tạo bác sĩ
      </Button>
      <Table
        dataSource={doctors}
        columns={columns}
        rowKey="_id"
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: doctors.length,
          onChange: (page) => setCurrentPage(page),
          showSizeChanger: false,
        }}
      />
      <Modal
        title={editingDoctor ? "Chỉnh sửa bác sĩ" : "Tạo bác sĩ"}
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

export default DoctorManagement;