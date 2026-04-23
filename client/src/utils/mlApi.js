import axios from "axios";

const mlApi = axios.create({
  baseURL: import.meta.env.VITE_ML_BASE_URL || "http://localhost:8000",
  withCredentials: false
});

export default mlApi;
