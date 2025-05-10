import axios from "axios";

export const loginUser = async (credentials) => {
  try {
    const res = await axios.post("http://localhost:8080/api/auth/login", credentials);
    return res.data;
  } catch (err) {
    throw err.response?.data?.message || "Đăng nhập thất bại!";
  }
};