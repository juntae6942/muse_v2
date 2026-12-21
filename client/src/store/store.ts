import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { persistReducer, persistStore } from 'redux-persist';

import popularReducer from './slices/popularSlice';
import userReducer from './slices/userSlice';

const reducers = combineReducers({
  user: userReducer,
  popular: popularReducer,
});

// 웹의 localStorage 대신 AsyncStorage 에 저장
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['user', 'popular'],
};

const persistedReducer = persistReducer(persistConfig, reducers);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export default store;
