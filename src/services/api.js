import { base_url } from "../baseUrl"
import axios from "axios";

// Create an Axios instance
const api = axios.create({
  baseURL: "http://localhost:4000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response, 
  async (error) => {
    if (error.response && error.response.status === 401) {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          const { data } = await axios.post("http://localhost:5000/api/refresh", { refreshToken });
          
          localStorage.setItem("access_token", data.accessToken);
          localStorage.setItem("refreshToken", data.refreshToken);
          
          error.config.headers.Authorization = `Bearer ${data.accessToken}`;
          return axios(error.config);
        } catch (refreshError) {
          console.error("Token refresh failed", refreshError);
          localStorage.removeItem("access_token");
          localStorage.removeItem("refreshToken");
          window.location.href = "/";
        }
      }
    }
    return Promise.reject(error);
  }
);

export const getApiData=async(endpoint)=>{
  const res=await axios.get(`${base_url}/${endpoint}`)
  return res.data
}
export const getSecureApiData = async (endpoint) => {
  const token = JSON.parse(localStorage.getItem('token'));
  
  try {
    const res = await axios.get(`${base_url}/${endpoint}`, {
      headers: {
        'Token': token
      }
    });
    return res.data;
  } catch (error) {
    // Let the caller handle the error
    throw error;
  }
};


export const postApiData=async(endpoint,data)=>{
   let token=JSON.parse(localStorage.getItem('token'))
    const res=await axios.post(`${base_url}/${endpoint}`,data,{
      headers:{
        'Token':token
      }
    })
    return res.data
}
export const updateApiData=async(endpoint,data)=>{
   let token=JSON.parse(localStorage.getItem('token'))
    const res=await axios.put(`${base_url}/${endpoint}`,data,{
      headers:{
        'Token':token
      }
    })
    return res.data
}
export const deleteApiData=async(endpoint)=>{
   let token=JSON.parse(localStorage.getItem('token'))
    const res=await axios.delete(`${base_url}/${endpoint}`,{
      headers:{
        'Token':token
      }
    })
    return res.data
}
export default api;
