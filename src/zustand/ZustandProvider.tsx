'use client';

import { createContext, type ReactNode, useContext, useRef } from 'react';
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
	initState?: Partial<TStoreState>;
};

export const ZustandProvider = ({
	children,
	initState,
}: TZustandProviderProps) => {
	const storeRef = useRef<TZustandStoreContext | null>(null);
	const seedRef = useRef<Partial<TStoreState> | undefined>(undefined);

	if (storeRef.current === null || seedRef.current !== initState) {
		storeRef.current = createZStore(initState);
		seedRef.current = initState;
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

// Hook to access the store API (getState/setState/subscribe) without subscribing.
// Use when you need imperative reads or writes that should NOT cause re-renders.
export const useZStoreApi = (): TZustandStoreContext => {
	const zustandStoreContext = useContext(ZustandStoreContext);

	if (!zustandStoreContext) {
		throw new Error(`useZStoreApi must be used within ZustandProvider`);
	}

	return zustandStoreContext;
};
