import type { PropsWithChildren, ReactElement } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { Provider } from 'react-redux';
import mockRouter from 'next-router-mock';
import type { UrlObject } from 'next-router-mock/dist/MemoryRouter';
import { QueryClientProvider } from '@tanstack/react-query';
import { render as rtlRender } from '@testing-library/react';
// We need up upgrade the @testing-library/react to get hooks functionality in the same package but the support is only for React > 17
import { renderHook as rtlRenderHook } from '@testing-library/react-hooks';
import type { Store } from 'redux';
import { ZustandProvider } from 'Zustand/ZustandProvider';

import { queryClient } from 'Utils/queryClient';

import { configureStore } from 'Store/configureStore';

export { mockAPICall } from './mockServer';

jest.mock('next/router', () => require('next-router-mock'));

export function renderWithEnv(
	ui: ReactElement,
	options: {
		initialState?: RootStateOrAny;
		store?: ReturnType<typeof configureStore>;
		initialRoute?: string | UrlObject;
	} = {},
) {
	const {
		initialState = {},
		store = configureStore(initialState),
		initialRoute = null,
		...renderOptions
	} = options;

	if (initialRoute) {
		mockRouter.push(initialRoute);
	}

	const Wrapper = ({ children }: PropsWithChildren<{}>): JSX.Element => (
		<QueryClientProvider client={queryClient}>
			<Provider store={store}>
				<ZustandProvider>{children}</ZustandProvider>
			</Provider>
		</QueryClientProvider>
	);

	return { store, ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }) };
}

export function renderHookWithEnv<S>(
	hook: (param: S) => any,
	param: S,
	options: {
		initialState?: RootStateOrAny;
		store?: ReturnType<typeof configureStore>;
		initialRoute?: string | UrlObject;
	} = {},
) {
	const {
		initialState = {},
		store = configureStore(initialState),
		initialRoute = null,
		...renderOptions
	} = options;

	if (initialRoute) {
		mockRouter.push(initialRoute);
	}

	const Wrapper = ({ children }: PropsWithChildren<{}>): JSX.Element => (
		<QueryClientProvider client={queryClient}>
			<Provider store={store}>
				<ZustandProvider>{children}</ZustandProvider>
			</Provider>
		</QueryClientProvider>
	);

	return {
		store,
		...rtlRenderHook(() => hook(param), {
			wrapper: Wrapper,
			...renderOptions,
		}),
	};
}

export const createMockStore = (initialState = {}): Store => ({
	getState: () => initialState,
	dispatch: jest.fn(),
	subscribe: jest.fn(),
	replaceReducer: jest.fn(),
	[Symbol.observable]: jest.fn(),
});
