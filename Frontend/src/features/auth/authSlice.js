import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  status: 'idle', // idle | loading | authenticated | guest
  sessionExpired: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthLoading(state) {
      state.status = 'loading';
    },
    setUser(state, action) {
      state.user = action.payload;
      state.status = action.payload ? 'authenticated' : 'guest';
      if (action.payload) state.sessionExpired = false;
    },
    clearUser(state) {
      state.user = null;
      state.status = 'guest';
    },
    setSessionExpired(state, action) {
      state.sessionExpired = action.payload ?? true;
    },
  },
});

export const { setAuthLoading, setUser, clearUser, setSessionExpired } = authSlice.actions;

export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
export const selectAuthStatus = (state) => state.auth.status;
export const selectSessionExpired = (state) => state.auth.sessionExpired;

export default authSlice.reducer;
