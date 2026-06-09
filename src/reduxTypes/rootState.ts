import type { AnyAction } from 'redux';
import type { ThunkAction, ThunkDispatch } from 'redux-thunk';

import type { RootState as TReducerRootState } from 'Reducers/rootReducer';

export type TRootState = TReducerRootState;

export type TAppDispatch = ThunkDispatch<TRootState, unknown, AnyAction>;

export type TAppThunk<R = void> = ThunkAction<
	R,
	TRootState,
	unknown,
	AnyAction
>;
