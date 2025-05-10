// services/accountService.js
import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;
// const API_URL = "http://localhost:8080/api/users";

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export const getCustomers = async () => {
  const res = await axios.get(`${BASE_URL}/api/customers/getallcustomer`, authHeader());
  return res.data;
};
export const searchCustomers = async (keyword) => {
  const res = await axios.get(`${BASE_URL}/api/customers/search?q=${encodeURIComponent(keyword)}`);
  return res.data;
};
export const createCustomer = async (data) => {
  const res = await axios.post(`${BASE_URL}/api/customers/create`, data, authHeader());
  return res.data;
};

export const updateCustomer = async (id, data) => {
  const res = await axios.put(`${BASE_URL}/api/customers/update/${id}`, data, authHeader());
  return res.data;
};

export const deleteCustomer= async (id) => {
  const res = await axios.delete(`${BASE_URL}/api/customers/delete/${id}`, authHeader());
  return res.data;
};

export const getCustomer = async (id) => {
  const res = await axios.get(`${BASE_URL}/api/customers/getcustomer/${id}`, {
    headers: authHeader()
  });
  return res.data;
};
