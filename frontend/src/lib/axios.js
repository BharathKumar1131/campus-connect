import axios from "axios";

const axiosInstance = axios.create({
  // Use VITE_API_URL from environment variables, fallback to local for dev
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  withCredentials: true, // IMPORTANT: Allows sending cookies to Render
});

export default axiosInstance;
