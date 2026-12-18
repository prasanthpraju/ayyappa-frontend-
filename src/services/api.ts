
import axios from "axios";

const STRAPI_URL =
  import.meta.env.VITE_API_URL

const api = axios.create({
  baseURL: STRAPI_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export { STRAPI_URL };
export default api;
