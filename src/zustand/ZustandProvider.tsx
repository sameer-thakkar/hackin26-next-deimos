'use client';

import { createContext, type ReactNode, useContext, useRef } from 'react';
import { useRouter } from 'next/router';
import { shallow } from 'zustand/shallow';
import { useStoreWithEqualityFn as useZustandStore } from 'zustand/traditional';

import { createZStore } from './createStore';
import type { TStoreState } from './type';

type TZustandStoreContext = ReturnType<typeof createZStore>;

const ZustandStoreContext = createContext<TZustandStoreContext | undefined>(
	undefined,
);

type TZustandProviderProps = {
	children: ReactNode;
	initState?: TStoreState;
};

export const ZustandProvider = ({
	children,
	initState,
}: TZustandProviderProps) => {
	const router = useRouter();
	const storeRef = useRef<TZustandStoreContext | null>(null);
	const routeRef = useRef<string>('');

	const currentRoute = router.asPath;
	if (storeRef.current === null || routeRef.current !== currentRoute) {
		storeRef.current = createZStore(initState);
		routeRef.current = currentRoute;
	}

	return (
		<ZustandStoreContext.Provider value={storeRef.current}>
			{children}
		</ZustandStoreContext.Provider>
	);
};

// Hook to get reactive state using a selector
export const useZStore = <T,>(
	selector: (state: TStoreState) => T,
	equalityFn?: (a: T, b: T) => boolean,
): T => {
	const zustandStoreContext = useContext(ZustandStoreContext);

	if (!zustandStoreContext) {
		throw new Error(`useZStore must be used within ZustandProvider`);
	}

	return useZustandStore(
		zustandStoreContext,
		selector,
		equalityFn ?? shallow,
	);
};

// Hook to get the store instance (non-reactive)
export const useZStoreInstance = (): TZustandStoreContext => {
	const zustandStoreContext = useContext(ZustandStoreContext);

	if (!zustandStoreContext) {
		throw new Error(
			`useZStoreInstance must be used within ZustandProvider`,
		);
	}

	return zustandStoreContext;
};
