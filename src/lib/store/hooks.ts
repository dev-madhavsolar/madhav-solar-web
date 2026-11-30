import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";
import type { AppDispatch, RootState } from "./store";

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

/** The bearer token for the current session, or null when signed out. */
export function useAuthToken() {
  return useAppSelector((state) => state.auth.accessToken);
}
