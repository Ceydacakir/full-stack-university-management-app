import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:7125/api",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("user_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;