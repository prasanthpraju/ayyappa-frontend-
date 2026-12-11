
import axios from "axios";

const STRAPI_URL = import.meta.env.VITE_STRAPI_URL;

export const strapi = axios.create({
  baseURL: `${STRAPI_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const STRAPI_MEDIA_URL = STRAPI_URL;

export default strapi;
