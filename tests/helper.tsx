import type { PropsWithChildren, ReactElement } from 'react';
import { Provider } from 'react-redux';
import mockRouter from 'next-router-mock';
import type { UrlObject } from 'next-router-mock/dist/MemoryRouter';
import { render as rtlRender } from '@testing-library/react';
import { jestPreviewConfigure } from 'jest-preview';

import { configureStore } from 'Store/configureStore';

jest.mock('next/router', () => require('next-router-mock'));

export function renderWithUtil(
	ui: ReactElement,
	options: {
		initialState?: Record<string, any>;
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
		<Provider store={store}>{children}</Provider>
	);

	return { store, ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }) };
}
