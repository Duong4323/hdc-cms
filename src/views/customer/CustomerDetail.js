// CustomerDetail.js
import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, notification, Popconfirm, Select, DatePicker, Tabs } from "antd";
import { useParams } from "react-router-dom";
import {
  getCustomerProfilesByCustomer,
  createCustomerProfile,
  updateCustomerProfile,
  deleteCustomerProfile,
} from "../../services/customerProfileService";
import {
  getAppointmentsByCustomer,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from "../../services/appointment";
import {
  getCustomer,
  updateCustomer,
} from "../../services/customer";
import "./CustomerDetail.css";
import moment from "moment";
const BASE_URL = process.env.REACT_APP_BASE_URL;
const { TabPane } = Tabs;

const CustomerDetail = () => {
  const { customer_id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [isAppointmentModalVisible, setIsAppointmentModalVisible] = useState(false);
  const [isCustomerModalVisible, setIsCustomerModalVisible] = useState(false);
  const [profileForm] = Form.useForm();
  const [appointmentForm] = Form.useForm();
  const [customerForm] = Form.useForm();
  const [editingProfile, setEditingProfile] = useState(null);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [profilePage, setProfilePage] = useState(1);
  const [appointmentPage, setAppointmentPage] = useState(1);
  const [pageSize] = useState(10);

  const fetchData = async () => {
    if (!customer_id) {
      notification.error({ message: "Lỗi", description: "Không tìm thấy ID khách hàng trong URL" });
      return;
    }

    setLoading(true);
    try {
      // Fetch customer details
      try {
        const customerData = await getCustomer(customer_id);
        console.log("Customer data:", customerData);
        setCustomer(customerData);
      } catch (err) {
        console.error("Customer fetch error:", err);
        notification.error({ message: "Lỗi khi lấy thông tin khách hàng", description: err.message });
        setCustomer(null);
      }

      // Fetch customer profiles
      try {
        const profileData = await getCustomerProfilesByCustomer(customer_id);
        console.log("Profile data:", profileData);
        setProfiles(profileData || []);
      } catch (err) {
        console.error("Profile fetch error:", err);
        notification.error({ message: "Lỗi khi lấy hồ sơ khách hàng", description: err.message });
        setProfiles([]);
      }

      // Fetch appointments and sort by date (nearest first)
      try {
        const appointmentData = await getAppointmentsByCustomer(customer_id);
        console.log("Appointment data:", appointmentData);
        const sortedAppointments = (appointmentData || []).sort((a, b) => moment(a.date).unix() - moment(b.date).unix());
        setAppointments(sortedAppointments);
      } catch (err) {
        console.error("Appointment fetch error:", err);
        notification.error({ message: "Lỗi khi lấy lịch hẹn", description: err.message });
        setAppointments([]);
      }

      // Fetch doctors
      try {
        const doctorData = await fetch(`${BASE_URL}/api/doctors/getalldoctor`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }).then(res => res.json());
        console.log("Doctor data:", doctorData);
        setDoctors(doctorData || []);
      } catch (err) {
        console.error("Doctor fetch error:", err);
        notification.error({ message: "Lỗi khi lấy danh sách bác sĩ", description: err.message });
        setDoctors([]);
      }
    } catch (err) {
      console.error("General fetch error:", err);
      notification.error({ message: "Lỗi không xác định", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [customer_id]);

  // Customer Handlers
  const handleCustomerEdit = () => {
    if (!customer) {
      notification.error({ message: "Lỗi", description: "Không có thông tin khách hàng để chỉnh sửa" });
      return;
    }
    customerForm.setFieldsValue(customer);
    setIsCustomerModalVisible(true);
  };

  const handleCustomerSubmit = async (values) => {
    try {
      await updateCustomer(customer_id, values);
      notification.success({ message: "Cập nhật khách hàng thành công" });
      setIsCustomerModalVisible(false);
      customerForm.resetFields();
      fetchData();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  // Profile Handlers
  const handleProfileSubmit = async (values) => {
    try {
      if (editingProfile) {
        await updateCustomerProfile(editingProfile._id, { ...values, customer_id });
        notification.success({ message: "Cập nhật hồ sơ thành công" });
      } else {
        await createCustomerProfile({ ...values, customer_id });
        notification.success({ message: "Tạo hồ sơ thành công" });
      }
      setIsProfileModalVisible(false);
      profileForm.resetFields();
      setEditingProfile(null);
      fetchData();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleProfileEdit = (record) => {
    setEditingProfile(record);
    profileForm.setFieldsValue({
      appointment_id: record.appointment_id?._id || undefined,
      result: record.result,
    });
    setIsProfileModalVisible(true);
  };

  const handleProfileDelete = async (id) => {
    try {
      await deleteCustomerProfile(id);
      notification.success({ message: "Xóa hồ sơ thành công" });
      fetchData();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  // Appointment Handlers
  const handleAppointmentSubmit = async (values) => {
    try {
      const formattedValues = {
        ...values,
        customer_id,
        date: values.date.toISOString(),
      };
      if (editingAppointment) {
        await updateAppointment(editingAppointment._id, formattedValues);
        notification.success({ message: "Cập nhật lịch hẹn thành công" });
      } else {
        await createAppointment(formattedValues);
        notification.success({ message: "Tạo lịch hẹn thành công" });
      }
      setIsAppointmentModalVisible(false);
      appointmentForm.resetFields();
      setEditingAppointment(null);
      fetchData();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleAppointmentEdit = (record) => {
    setEditingAppointment(record);
    appointmentForm.setFieldsValue({
      ...record,
      date: moment(record.date),
      doctor_id: record.doctor_id?._id || undefined,
      reason: record.reason,
      result: record.result,
    });
    setIsAppointmentModalVisible(true);
  };

  const handleAppointmentDelete = async (id) => {
    try {
      await deleteAppointment(id);
      notification.success({ message: "Xóa lịch hẹn thành công" });
      fetchData();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  // Table Columns
  const profileColumns = [
    {
      title: "ID",
      dataIndex: "_id",
      key: "_id",
      render: (_, __, index) => (appointmentPage - 1) * pageSize + index + 1,
    },
    {
      title: "Ngày hẹn",
      dataIndex: "date",
      key: "date",
      render: (date) => moment(date).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Bác sĩ",
      dataIndex: "doctor_id",
      key: "doctor_id",
      render: (doctor) => doctor?.name || "Chưa chỉ định",
    },
    { title: "Lý do", dataIndex: "reason", key: "reason" },
    { title: "Kết quả", dataIndex: "result", key: "result" },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <>
          <Button
            type="link"
            onClick={() => handleAppointmentEdit(record)}
            style={{ marginRight: 8 }}
          >
            Chỉnh sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc muốn xóa?"
            onConfirm={() => handleAppointmentDelete(record._id)}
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

  const appointmentColumns = [
    {
      title: "ID",
      dataIndex: "_id",
      key: "_id",
      render: (_, __, index) => (appointmentPage - 1) * pageSize + index + 1,
    },
    {
      title: "Ngày hẹn",
      dataIndex: "date",
      key: "date",
      render: (date) => moment(date).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Bác sĩ",
      dataIndex: "doctor_id",
      key: "doctor_id",
      render: (doctor) => doctor?.name || "Chưa chỉ định",
    },
    { title: "Lý do", dataIndex: "reason", key: "reason" },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <>
          <Button
            type="link"
            onClick={() => handleAppointmentEdit(record)}
            style={{ marginRight: 8 }}
          >
            Chỉnh sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc muốn xóa?"
            onConfirm={() => handleAppointmentDelete(record._id)}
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
  const noteColumns = [
    {
      title: "ID",
      dataIndex: "_id",
      key: "_id",
      render: (_, __, index) => (profilePage - 1) * pageSize + index + 1,
    },
    { title: "Ghi chú", dataIndex: "result", key: "result" },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => moment(date).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <>
          <Button
            type="link"
            onClick={() => handleProfileEdit(record)}
            style={{ marginRight: 8 }}
          >
            Chỉnh sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc muốn xóa?"
            onConfirm={() => handleProfileDelete(record._id)}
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
      <h2 style={{ margin: 0, fontSize: '18px' }}>
  Chi tiết khách hàng: {customer ? customer.name : "Đang tải..."}
</h2>

      {customer && (
        <div style={{ margin: "16px 0" }}>
         <p><strong>Email:</strong> {customer.email}   <strong>Số điện thoại:</strong> {customer.phone}</p>
          <Button type="primary" onClick={handleCustomerEdit}>
            Chỉnh sửa thông tin
          </Button>
        </div>
      )}
      <Tabs defaultActiveKey="profiles">
        <TabPane tab="Hồ sơ khám" key="profiles">
          <Table
            dataSource={appointments}
            columns={profileColumns}
            rowKey="_id"
            loading={loading}
            pagination={{
              current: appointmentPage,
              pageSize: pageSize,
              total: appointments.length,
              onChange: (page) => setAppointmentPage(page),
              showSizeChanger: false,
            }}
          />
        </TabPane>
        <TabPane tab="Lịch hẹn" key="appointments">
          <Button
            type="primary"
            onClick={() => {
              setIsAppointmentModalVisible(true);
              appointmentForm.resetFields();
              setEditingAppointment(null);
            }}
            style={{ margin: "16px 0" }}
          >
            Tạo lịch hẹn
          </Button>
          <Table
            dataSource={appointments}
            columns={appointmentColumns}
            rowKey="_id"
            loading={loading}
            pagination={{
              current: appointmentPage,
              pageSize: pageSize,
              total: appointments.length,
              onChange: (page) => setAppointmentPage(page),
              showSizeChanger: false,
            }}
          />
        </TabPane>
        <TabPane tab="Ghi chú" key="notes">
          <Button
            type="primary"
            onClick={() => {
              setIsProfileModalVisible(true);
              profileForm.resetFields();
              setEditingProfile(null);
            }}
            style={{ margin: "16px 0" }}
          >
            Thêm ghi chú
          </Button>
          <Table
            dataSource={profiles}
            columns={noteColumns}
            rowKey="_id"
            loading={loading}
            pagination={{
              current: profilePage,
              pageSize: pageSize,
              total: profiles.length,
              onChange: (page) => setProfilePage(page),
              showSizeChanger: false,
            }}
          />
        </TabPane>
      </Tabs>

      {/* Customer Edit Modal */}
      <Modal
        title="Chỉnh sửa khách hàng"
        visible={isCustomerModalVisible}
        onCancel={() => setIsCustomerModalVisible(false)}
        onOk={() => customerForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={customerForm} layout="vertical" onFinish={handleCustomerSubmit}>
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

      {/* Profile Modal */}
      <Modal
        title={editingProfile ? "Chỉnh sửa hồ sơ" : "Tạo hồ sơ"}
        visible={isProfileModalVisible}
        onCancel={() => setIsProfileModalVisible(false)}
        onOk={() => profileForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={profileForm} layout="vertical" onFinish={handleProfileSubmit}>
          <Form.Item
            name="result"
            label="Ghi chú"
            rules={[{ required: true, message: "Vui lòng nhập kết quả!" }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Appointment Modal */}
      <Modal
        title={editingAppointment ? "Chỉnh sửa lịch hẹn" : "Tạo lịch hẹn"}
        visible={isAppointmentModalVisible}
        onCancel={() => setIsAppointmentModalVisible(false)}
        onOk={() => appointmentForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={appointmentForm} layout="vertical" onFinish={handleAppointmentSubmit}>
          <Form.Item
            name="doctor_id"
            label="Bác sĩ"
          >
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
          <Form.Item
            name="result"
            label="Kết quả"
            rules={[{ required: false, message: "Vui lòng nhập kết quả!" }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CustomerDetail;