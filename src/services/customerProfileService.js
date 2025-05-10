import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export const getCustomerProfilesByCustomer = async (customer_id) => {
  const res = await axios.get(`${BASE_URL}/api/customerprofile/getbycustomer/${customer_id}`, authHeader());
  return res.data;
};

export const createCustomerProfile = async (data) => {
  const res = await axios.post(`${BASE_URL}/api/customerprofile/create`, data, authHeader());
  return res.data;
};

export const updateCustomerProfile = async (id, data) => {
  const res = await axios.put(`${BASE_URL}/api/customerprofile/updatecustomerprofile/${id}`, data, authHeader());
  return res.data;
};

export const deleteCustomerProfile = async (id) => {
  const res = await axios.delete(`${BASE_URL}/api/customerprofile/delete/${id}`, authHeader());
  return res.data;
};
