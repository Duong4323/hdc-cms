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

// Form for creating new appointments
const CreateAppointmentForm = ({ form, doctors, onFinish }) => {
  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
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
      <Form.Item name="result" label="Kết quả" rules={[{ required: false }]}>
        <Input.TextArea rows={4} />
      </Form.Item>
    </Form>
  );
};

// Form for editing existing appointments
const EditAppointmentForm = ({ form, doctors, originalDate, onFinish }) => {
  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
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
      <Form.Item name="date" label="Ngày hẹn" rules={[{ required: false }]}>
        <DatePicker
          showTime
          format="DD/MM/YYYY HH:mm"
          style={{ width: "100%" }}
          placeholder={originalDate ? originalDate.format("DD/MM/YYYY HH:mm") : "Chọn ngày giờ"}
        />
      </Form.Item>
      <Form.Item name="result" label="Kết quả" rules={[{ required: false }]}>
        <Input.TextArea rows={4} />
      </Form.Item>
    </Form>
  );
};

const CustomerDetail = () => {
  const { customer_id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [isCreateAppointmentModalVisible, setIsCreateAppointmentModalVisible] = useState(false);
  const [isEditAppointmentModalVisible, setIsEditAppointmentModalVisible] = useState(false);
  const [isCustomerModalVisible, setIsCustomerModalVisible] = useState(false);
  const [profileForm] = Form.useForm();
  const [createAppointmentForm] = Form.useForm();
  const [editAppointmentForm] = Form.useForm();
  const [customerForm] = Form.useForm();
  const [editingProfile, setEditingProfile] = useState(null);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [originalDate, setOriginalDate] = useState(null);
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
        const sortedAppointments = (appointmentData || []).sort(
          (a, b) => moment(a.date).unix() - moment(b.date).unix()
        );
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
        }).then((res) => res.json());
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
  const handleCreateAppointmentSubmit = async (values) => {
    try {
      const formattedValues = {
        ...values,
        customer_id,
        date: values.date.toISOString(),
      };
      await createAppointment(formattedValues);
      notification.success({ message: "Tạo lịch hẹn thành công" });
      setIsCreateAppointmentModalVisible(false);
      createAppointmentForm.resetFields();
      fetchData();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleEditAppointmentSubmit = async (values) => {
    try {
      const formattedValues = {
        ...values,
        customer_id,
        date: values.date ? values.date.toISOString() : originalDate.toISOString(),
      };
      await updateAppointment(editingAppointment._id, formattedValues);
      notification.success({ message: "Cập nhật lịch hẹn thành công" });
      setIsEditAppointmentModalVisible(false);
      setEditingAppointment(null);
      setOriginalDate(null);
      editAppointmentForm.resetFields();
      fetchData();
    } catch (err) {
      notification.error({ message: "Lỗi", description: err.message });
    }
  };

  const handleAppointmentEdit = (record) => {
    setEditingAppointment(record);
    setOriginalDate(moment(record.date));
    editAppointmentForm.setFieldsValue({
      ...record,
      date: null, // Clear date field when editing
      doctor_id: record.doctor_id?._id || undefined,
      reason: record.reason,
      result: record.result,
    });
    setIsEditAppointmentModalVisible(true);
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
      <h2 style={{ margin: 0, fontSize: "18px" }}>
        Chi tiết khách hàng: {customer ? customer.name : "Đang tải..."}
      </h2>

      {customer && (
        <div style={{ margin: "16px 0" }}>
          <p>
            <strong>Email:</strong> {customer.email} <strong>Số điện thoại:</strong> {customer.phone}
          </p>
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
              setIsCreateAppointmentModalVisible(true);
              createAppointmentForm.resetFields();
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
        open={isCustomerModalVisible}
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
            rules={[{ type: "email", message: "Email không hợp lệ!" }]}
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
        open={isProfileModalVisible}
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

      {/* Create Appointment Modal */}
      <Modal
        title="Tạo lịch hẹn"
        open={isCreateAppointmentModalVisible}
        onCancel={() => setIsCreateAppointmentModalVisible(false)}
        onOk={() => createAppointmentForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <CreateAppointmentForm
          form={createAppointmentForm}
          doctors={doctors}
          onFinish={handleCreateAppointmentSubmit}
        />
      </Modal>

      {/* Edit Appointment Modal */}
      <Modal
        title="Chỉnh sửa lịch hẹn"
        open={isEditAppointmentModalVisible}
        onCancel={() => {
          setIsEditAppointmentModalVisible(false);
          setOriginalDate(null);
        }}
        onOk={() => editAppointmentForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <EditAppointmentForm
          form={editAppointmentForm}
          doctors={doctors}
          originalDate={originalDate}
          onFinish={handleEditAppointmentSubmit}
        />
      </Modal>
    </div>
  );
};

export default CustomerDetail;