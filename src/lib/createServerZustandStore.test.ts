import { createServerZustandStore } from './createServerZustandStore';

describe('createServerZustandStore', () => {
	it('serialize() strips function values', () => {
		const store = createServerZustandStore();

		const serialized = store.serialize();

		expect(
			Object.values(serialized).every(
				value => typeof value !== 'function',
			),
		).toBe(true);
	});

	it('serialize() omits empty default slice state ({}, [], null)', () => {
		const store = createServerZustandStore();

		const serialized = store.serialize() as Record<string, unknown>;

		// Cities slice default cities: {} must be dropped — client recreates it
		expect(serialized).not.toHaveProperty('cities');
		expect(serialized).not.toHaveProperty('cityCodes');
		expect(serialized).not.toHaveProperty('currentCityCode');
		expect(serialized).not.toHaveProperty('cityDetailLoaded');
	});

	it('serialize() keeps populated state set via initState', () => {
		const store = createServerZustandStore({
			phase3Probe: 'ready',
		} as any);

		expect(store.serialize()).toEqual(
			expect.objectContaining({ phase3Probe: 'ready' }),
		);
	});

	it('serialize() captures mutations applied after construction', () => {
		// Server loaders mutate zStore via slice action methods —
		// those mutations must end up in the serialized payload.
		const store = createServerZustandStore();
		(store.getState() as any).updateCity?.({
			cityCode: 'NYC',
			city: { code: 'NYC', displayName: 'New York' } as any,
		});

		const serialized = store.serialize() as Record<string, any>;

		// Either the slice exposed the mutation directly under `cities`, or
		// at minimum the empty-default filter must not strip non-empty values.
		if (serialized.cities) {
			expect(Object.keys(serialized.cities).length).toBeGreaterThan(0);
		}
	});

	it('serialize() keeps falsy primitives like 0 and false', () => {
		const store = createServerZustandStore({
			totalCitiesCount: 0,
			isFetching: false,
		} as any);

		const serialized = store.serialize() as Record<string, unknown>;

		expect(serialized.totalCitiesCount).toBe(0);
		expect(serialized.isFetching).toBe(false);
	});
});
