import { useDispatch } from 'react-redux';

import type { TAppDispatch } from 'ReduxTypes/rootState';

export const useAppDispatch = (): TAppDispatch => useDispatch<TAppDispatch>();
