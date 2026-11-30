import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ApiError } from "@/lib/api/client";
import { authApi } from "./authApi";
import { clearAuth, saveAuth, type StoredAuth } from "./authStorage";
import type { AdminUser, LoginRequest } from "./types";

interface AuthState {
  admin: AdminUser | null;
  accessToken: string | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  // False until `rehydrated` runs once on mount. Route guards wait for this before
  // deciding whether a session exists, or they would bounce a signed-in admin to
  // the login page in the instant before localStorage has been read.
  hasHydrated: boolean;
}

const initialState: AuthState = {
  admin: null,
  accessToken: null,
  status: "idle",
  hasHydrated: false,
};

function clearSession(state: AuthState) {
  state.admin = null;
  state.accessToken = null;
  state.status = "idle";
  clearAuth();
}

export const login = createAsyncThunk(
  "auth/login",
  async (body: LoginRequest, { rejectWithValue }) => {
    try {
      return await authApi.login(body);
    } catch (error) {
      return rejectWithValue(
        error instanceof ApiError ? error.message : "Invalid email or password.",
      );
    }
  },
);

/** Signs out here at once and on the API too. Signing out never waits on the network. */
export const logout = createAsyncThunk("auth/logout", (_: void, { getState, dispatch }) => {
  const { accessToken } = (getState() as { auth: AuthState }).auth;
  dispatch(loggedOut());
  if (accessToken) {
    authApi.logout(accessToken).catch(() => undefined);
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loggedOut(state) {
      clearSession(state);
    },
    // The API answered 401: the token is gone or no longer valid.
    sessionExpired(state) {
      clearSession(state);
    },
    rehydrated(state, action: PayloadAction<StoredAuth | null>) {
      if (action.payload) {
        state.admin = action.payload.admin;
        state.accessToken = action.payload.accessToken;
      }
      state.hasHydrated = true;
    },
    // Changing your own password revokes every token, including this one, so this
    // session adopts the fresh token the response carries.
    accessTokenRotated(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
      if (state.admin) {
        saveAuth({ accessToken: action.payload, admin: state.admin });
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.admin = action.payload.admin;
        state.accessToken = action.payload.accessToken;
        saveAuth(action.payload);
      })
      .addCase(login.rejected, (state) => {
        state.status = "failed";
      });
  },
});

export const { loggedOut, rehydrated, sessionExpired, accessTokenRotated } = authSlice.actions;
export default authSlice.reducer;
