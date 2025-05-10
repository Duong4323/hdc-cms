import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});
export const getAppointmentsByCustomer = async (customer_id) => {
  const res = await axios.get(`${BASE_URL}/api/appointments/getbycustomer/${customer_id}`, authHeader());
  return res.data;
};
export const getAppointments = async () => {
  const res = await axios.get(`${BASE_URL}/api/appointments/getallappointment`, authHeader());
  return res.data;
};

export const createAppointment = async (data) => {
  const res = await axios.post(`${BASE_URL}/api/appointments/create`, data, authHeader());
  return res.data;
};

export const updateAppointment = async (id, data) => {
  const res = await axios.put(`${BASE_URL}/api/appointments/updateappointment/${id}`, data, authHeader());
  return res.data;
};

export const deleteAppointment = async (id) => {
  const res = await axios.delete(`${BASE_URL}/api/appointments/delete/${id}`, authHeader());
  return res.data;
};