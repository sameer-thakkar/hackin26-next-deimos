import rootReducer from 'Reducers/rootReducer';

jest.mock('next-redux-wrapper', () => ({
	HYDRATE: '__NEXT_REDUX_WRAPPER_HYDRATE__',
	createWrapper: () => ({
		useWrappedStore: jest.fn(),
		getInitialAppProps: jest.fn(),
	}),
}));

const HYDRATE = '__NEXT_REDUX_WRAPPER_HYDRATE__';

const baseState = () =>
	rootReducer(undefined, { type: '@@INIT' }) as Record<string, any>;

describe('rootReducer', () => {
	describe('normal actions', () => {
		it('initialises all slices on first call with undefined state', () => {
			const state = rootReducer(undefined, { type: '@@INIT' });
			expect(state).toBeDefined();
			expect(state).toHaveProperty('user');
			expect(state).toHaveProperty('productStore');
			expect(state).toHaveProperty('currencies');
		});

		it('passes through non-HYDRATE actions to the combined reducer unchanged', () => {
			const initial = baseState();
			const next = rootReducer(initial as any, {
				type: 'SOME_UNKNOWN_ACTION',
			});
			expect(next).toStrictEqual(initial);
		});
	});

	describe('HYDRATE action', () => {
		it('merges server payload over existing state', () => {
			const current = {
				...baseState(),
				productStore: { product: { id: 'old' } },
			};
			const serverPayload = {
				productStore: { product: { id: 'new-from-server' } },
			};

			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: serverPayload,
			});

			expect((next as any).productStore.product.id).toBe(
				'new-from-server',
			);
		});

		it('preserves the client-owned "user" slice during hydration', () => {
			const clientUser = { customerId: 'client-user-123' };
			const current = {
				...baseState(),
				user: { user: clientUser },
			};
			const serverPayload = {
				user: { user: { customerId: 'server-user-456' } },
			};

			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: serverPayload,
			});

			expect((next as any).user.user.customerId).toBe('client-user-123');
		});

		it('preserves "userGeoLocation" during hydration', () => {
			const current = {
				...baseState(),
				userGeoLocation: { country: 'DE' },
			};
			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: { userGeoLocation: { country: 'US' } },
			});

			expect((next as any).userGeoLocation.country).toBe('DE');
		});

		it('preserves "gtm" during hydration', () => {
			const current = { ...baseState(), gtm: { clientData: 'kept' } };
			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: { gtm: { clientData: 'overwritten' } },
			});

			expect((next as any).gtm.clientData).toBe('kept');
		});

		it('preserves "searchResults" during hydration', () => {
			const current = {
				...baseState(),
				searchResults: { query: 'paris', results: [1, 2, 3] },
			};
			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: { searchResults: { query: 'london', results: [] } },
			});

			expect((next as any).searchResults.query).toBe('paris');
		});

		it('preserves "fetchingStatus" during hydration', () => {
			const current = {
				...baseState(),
				fetchingStatus: { isFetching: true },
			};
			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: { fetchingStatus: { isFetching: false } },
			});

			expect((next as any).fetchingStatus.isFetching).toBe(true);
		});

		it('does NOT protect non-listed slices — server payload wins', () => {
			const current = {
				...baseState(),
				productStore: { product: { id: 'client-product' } },
			};
			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: {
					productStore: { product: { id: 'server-product' } },
				},
			});

			expect((next as any).productStore.product.id).toBe(
				'server-product',
			);
		});

		it('preserves client-resolved "experiments" so a GSSP navigation does not reset resolution to pending', () => {
			// Client has resolved experiments from cookies after mount.
			const current = {
				...baseState(),
				experiments: {
					experiments: { CTA_COPY_LOCALE_EXPERIMENT: 'Treatment' },
					experimentTracked: {},
					isLoading: false,
					isClientSideExperimentResolutionPending: false,
				},
			};
			// Server payload (e.g. from a language switch) is always unresolved.
			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: {
					experiments: {
						experiments: {},
						experimentTracked: {},
						isLoading: true,
						isClientSideExperimentResolutionPending: true,
					},
				},
			});

			expect(
				(next as any).experiments
					.isClientSideExperimentResolutionPending,
			).toBe(false);
			expect(
				(next as any).experiments.experiments
					.CTA_COPY_LOCALE_EXPERIMENT,
			).toBe('Treatment');
		});

		it('lets server "experiments" win on the first (still-pending) hydration', () => {
			// Before client resolution, the flag is still pending — server wins so
			// SSR experiment-gated rendering is preserved (no hydration mismatch).
			const current = {
				...baseState(),
				experiments: {
					experiments: {},
					experimentTracked: {},
					isLoading: true,
					isClientSideExperimentResolutionPending: true,
				},
			};
			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: {
					experiments: {
						experiments: { SOME_EXPERIMENT: 'Control' },
						experimentTracked: {},
						isLoading: false,
						isClientSideExperimentResolutionPending: true,
					},
				},
			});

			expect((next as any).experiments.experiments.SOME_EXPERIMENT).toBe(
				'Control',
			);
		});

		it('handles HYDRATE with undefined state (first server render)', () => {
			const next = rootReducer(undefined, {
				type: HYDRATE,
				payload: { productStore: { product: { id: 'first-load' } } },
			});

			// No client state to preserve — server payload applies directly.
			expect((next as any).productStore.product.id).toBe('first-load');
		});

		it('skips preserving a client slice when it is undefined in current state', () => {
			const current = {
				...baseState(),
				user: undefined as any,
			};
			const serverUser = { user: { customerId: 'server-user' } };

			const next = rootReducer(current as any, {
				type: HYDRATE,
				payload: { user: serverUser },
			});

			// Slice was undefined client-side, so server value should win.
			expect((next as any).user).toStrictEqual(serverUser);
		});
	});
});
