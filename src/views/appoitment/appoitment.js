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

// Form for creating new appointments
const CreateAppointmentForm = ({ form, customers, doctors, onFinish }) => {
  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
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
        <DatePicker
          showTime
          format="DD/MM/YYYY HH:mm"
          style={{ width: "100%" }}
          placeholder="Chọn ngày giờ"
        />
      </Form.Item>
    </Form>
  );
};

// Form for editing existing appointments
const EditAppointmentForm = ({ form, customers, doctors, originalDate, onFinish }) => {
  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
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
        rules={[{ required: false }]}
      >
        <DatePicker
          showTime
          format="DD/MM/YYYY HH:mm"
          style={{ width: "100%" }}
          placeholder={originalDate ? originalDate.format("DD/MM/YYYY HH:mm") : "Chọn ngày giờ"}
        />
      </Form.Item>
    </Form>
  );
};

const AppointmentManagement = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [customers, setCustomers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [upcomingAppointmentsCount, setUpcomingAppointmentsCount] = useState(0);
  const [originalDate, setOriginalDate] = useState(null);

  const navigate = useNavigate();

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const data = await getAppointments();
      const sortedAppointments = data.sort((a, b) => new Date(a.date) - new Date(b.date));
      const todayStart = moment().startOf("day").toDate();
      const upcomingAppointments = sortedAppointments.filter(
        (appointment) => new Date(appointment.date) >= todayStart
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

  const handleCreateSubmit = async (values) => {
    try {
      const formattedValues = {
        ...values,
        date: values.date.toISOString(),
      };
      await createAppointment(formattedValues);
      notification.success({ message: "Tạo lịch hẹn thành công" });
      setIsCreateModalVisible(false);
      createForm.resetFields();
      fetchAppointments();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleEditSubmit = async (values) => {
    try {
      const formattedValues = {
        ...values,
        date: values.date ? values.date.toISOString() : originalDate.toISOString(),
      };
      await updateAppointment(editingAppointment._id, formattedValues);
      notification.success({ message: "Cập nhật lịch hẹn thành công" });
      setIsEditModalVisible(false);
      editForm.resetFields();
      setEditingAppointment(null);
      setOriginalDate(null);
      fetchAppointments();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleEdit = (record) => {
    setEditingAppointment(record);
    setOriginalDate(moment(record.date));
    editForm.setFieldsValue({
      ...record,
      customer_id: record.customer_id?._id,
      doctor_id: record.doctor_id?._id,
      date: null, // Clear date field when editing
    });
    setIsEditModalVisible(true);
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
      render: (customer) =>
        customer ? (
          <a onClick={() => navigate(`/customer/${customer._id}`)}>{customer.name}</a>
        ) : (
          "N/A"
        ),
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
          setIsCreateModalVisible(true);
          createForm.resetFields();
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
      {/* Create Appointment Modal */}
      <Modal
        title="Tạo lịch hẹn"
        open={isCreateModalVisible}
        onCancel={() => setIsCreateModalVisible(false)}
        onOk={() => createForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <CreateAppointmentForm
          form={createForm}
          customers={customers}
          doctors={doctors}
          onFinish={handleCreateSubmit}
        />
      </Modal>
      {/* Edit Appointment Modal */}
      <Modal
        title="Chỉnh sửa lịch hẹn"
        open={isEditModalVisible}
        onCancel={() => {
          setIsEditModalVisible(false);
          setOriginalDate(null);
        }}
        onOk={() => editForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <EditAppointmentForm
          form={editForm}
          customers={customers}
          doctors={doctors}
          originalDate={originalDate}
          onFinish={handleEditSubmit}
        />
      </Modal>
    </div>
  );
};

export default AppointmentManagement;