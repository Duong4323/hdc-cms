import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  notification,
  Popconfirm,
  Select,
  DatePicker,
} from "antd";
import {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from "../../services/appointment";
import { useNavigate } from "react-router-dom";
import "./AppointmentManagement.css";
import moment from "moment";

const BASE_URL = process.env.REACT_APP_BASE_URL;

const AppointmentManagement = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [customers, setCustomers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [upcomingAppointmentsCount, setUpcomingAppointmentsCount] = useState(0);

  const navigate = useNavigate();

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const data = await getAppointments();
      const sortedAppointments = data.sort((a, b) => new Date(a.date) - new Date(b.date));
      const upcomingAppointments = sortedAppointments.filter(
        (appointment) => new Date(appointment.date) > new Date()
      );
      setUpcomingAppointmentsCount(upcomingAppointments.length);
      setAppointments(sortedAppointments);
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomersAndDoctors = async () => {
    try {
      const customerData = await fetch(`${BASE_URL}/api/customers/getallcustomer`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }).then((res) => res.json());

      const doctorData = await fetch(`${BASE_URL}/api/doctors/getalldoctor`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }).then((res) => res.json());

      setCustomers(customerData);
      setDoctors(doctorData);
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchCustomersAndDoctors();
  }, []);

  const handleSubmit = async (values) => {
    try {
      const formattedValues = {
        ...values,
        date: values.date.toISOString(),
      };
      if (editingAppointment) {
        await updateAppointment(editingAppointment._id, formattedValues);
        notification.success({ message: "Cập nhật lịch hẹn thành công" });
      } else {
        await createAppointment(formattedValues);
        notification.success({ message: "Tạo lịch hẹn thành công" });
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingAppointment(null);
      fetchAppointments();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleEdit = (record) => {
    setEditingAppointment(record);
    form.setFieldsValue({
      ...record,
      date: moment(record.date),
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteAppointment(id);
      notification.success({ message: "Xóa lịch hẹn thành công" });
      fetchAppointments();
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
    {
      title: "Khách hàng",
      dataIndex: "customer_id",
      key: "customer_id",
      render: (customer) => customer?.name || "N/A",
    },
    {
      title: "Bác sĩ",
      dataIndex: "doctor_id",
      key: "doctor_id",
      render: (doctor) => doctor?.name || "Chưa chỉ định",
    },
    {
      title: "Lý do",
      dataIndex: "reason",
      key: "reason",
    },
    {
      title: "Ngày hẹn",
      dataIndex: "date",
      key: "date",
      render: (date) => moment(date).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => handleEdit(record)} style={{ marginRight: 8 }}>
            Chỉnh sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc muốn xóa?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger style={{ marginRight: 8 }}>
              Xoá
            </Button>
          </Popconfirm>
          <Button
            type="link"
            onClick={() => navigate(`/customer/${record.customer_id?._id}`)}
          >
            Chi tiết
          </Button>
        </>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ margin: 0 }}>Danh sách lịch hẹn</h2>
      <Button
        type="primary"
        onClick={() => {
          setIsModalVisible(true);
          form.resetFields();
          setEditingAppointment(null);
        }}
        style={{ margin: "16px 0" }}
      >
        Tạo lịch hẹn
      </Button>
      <Table
        dataSource={appointments}
        columns={columns}
        rowKey="_id"
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: appointments.length,
          onChange: (page) => setCurrentPage(page),
          showSizeChanger: false,
        }}
      />
      <Modal
        title={editingAppointment ? "Chỉnh sửa lịch hẹn" : "Tạo lịch hẹn"}
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="customer_id"
            label="Khách hàng"
            rules={[{ required: true, message: "Vui lòng chọn khách hàng!" }]}
          >
            <Select placeholder="Chọn khách hàng">
              {customers.map((customer) => (
                <Select.Option key={customer._id} value={customer._id}>
                  {customer.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="doctor_id" label="Bác sĩ">
            <Select placeholder="Chọn bác sĩ" allowClear>
              {doctors.map((doctor) => (
                <Select.Option key={doctor._id} value={doctor._id}>
                  {doctor.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="reason"
            label="Lý do"
            rules={[{ required: true, message: "Vui lòng nhập lý do!" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="date"
            label="Ngày hẹn"
            rules={[{ required: true, message: "Vui lòng chọn ngày hẹn!" }]}
          >
            <DatePicker showTime format="DD/MM/YYYY HH:mm" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AppointmentManagement;
