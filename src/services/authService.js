import axios from "axios";
const BASE_URL = process.env.REACT_APP_BASE_URL;
export const loginUser = async (credentials) => {
  try {
    const res = await axios.post(`${BASE_URL}/api/auth/login`, credentials);
    return res.data;
  } catch (err) {
    throw err.response?.data?.message || "Đăng nhập thất bại!";
  }
};