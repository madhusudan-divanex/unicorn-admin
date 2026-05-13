// src/redux/slices/adminSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { base_url } from '../../baseUrl'






export const fetchAdminData = createAsyncThunk(
  'admin/fetchAdminData',
  async (_, { rejectWithValue }) => {
    try {
      const token = JSON.parse(localStorage.getItem('token'))
      const response = await fetch(`${base_url}/get-admin-profile`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Token: token,
        },
      })

      const result = await response.json()
      if (result.success) {
        return result
      } else {
        return rejectWithValue(result.message)
      }
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    adminData: null,
    paymentData:null,
    websiteData:null,
    loading: false,
    error: null,
  },
  reducers: {
    setAdminData(state, action) {
      state.adminData = action.payload
    },
    setWebsiteData(state, action){
      state.websiteData = action.payload
    },
    clearAdminData(state) {
      state.adminData = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminData.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAdminData.fulfilled, (state, action) => {
        state.loading = false
        state.adminData = action.payload.adminData
        state.paymentData=action.payload.paymentData
      })
      .addCase(fetchAdminData.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { setAdminData, clearAdminData ,setWebsiteData} = adminSlice.actions
export default adminSlice.reducer
