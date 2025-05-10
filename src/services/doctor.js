// services/accountService.js
import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;
// const API_URL = "http://localhost:8080/api/users";

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export const getCustomers = async () => {
  const res = await axios.get(`${BASE_URL}/api/doctors/getalldoctor`, authHeader());
  return res.data;
};

export const createCustomer = async (data) => {
  const res = await axios.post(`${BASE_URL}/api/doctors/create`, data, authHeader());
  return res.data;
};

export const updateCustomer = async (id, data) => {
  const res = await axios.put(`${BASE_URL}/api/doctors/update/${id}`, data, authHeader());
  return res.data;
};

export const deleteCustomer= async (id) => {
  const res = await axios.delete(`${BASE_URL}/api/doctors/delete/${id}`, authHeader());
  return res.data;
};

export const getCustomer = async (id) => {
  const res = await axios.get(`${BASE_URL}/api/doctors/getcustomer/${id}`, authHeader());
  return res.data;
};
