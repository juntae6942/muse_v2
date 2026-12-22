import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { PURGE } from 'redux-persist';

export interface UserState {
  token: string;
  username: string;
  userTier: string;
  tierImageUrl: string;
  genre: string;
}

const initialStateValue: UserState = {
  token: '',
  username: '',
  userTier: '',
  tierImageUrl: '',
  genre: '',
};

export const userSlice = createSlice({
  name: 'user',
  initialState: { value: initialStateValue },
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.value.token = action.payload;
    },
    setName: (state, action: PayloadAction<string>) => {
      state.value.username = action.payload;
    },
    setUserInfo: (
      state,
      action: PayloadAction<Pick<UserState, 'username' | 'userTier' | 'tierImageUrl'>>,
    ) => {
      Object.assign(state.value, action.payload);
    },
    login: (state, action: PayloadAction<UserState>) => {
      state.value = action.payload;
    },
    logout: (state) => {
      state.value = initialStateValue;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(PURGE, (state) => {
      state.value = initialStateValue;
    });
  },
});

export const { setName, setUserInfo, login, logout, setToken } = userSlice.actions;
export default userSlice.reducer;
