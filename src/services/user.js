// services/accountService.js
import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;
// const API_URL = "http://localhost:8080/api/users";

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export const getAccounts = async () => {
  const res = await axios.get(`${BASE_URL}/api/users/getalluser`, authHeader());
  return res.data;
};

export const createAccount = async (data) => {
  const res = await axios.post(`${BASE_URL}/api/users/create`, data, authHeader());
  return res.data;
};

export const updateAccount = async (id, data) => {
  const res = await axios.put(`${BASE_URL}/api/users/updateuser/${id}`, data, authHeader());
  return res.data;
};

export const deleteAccount = async (id) => {
  const res = await axios.delete(`${BASE_URL}/api/users/delete/${id}`, authHeader());
  return res.data;
};

export const getAccount = async (id) => {
  const res = await axios.get(`${BASE_URL}/api/users/getuser/${id}`, authHeader());
  return res.data;
};
