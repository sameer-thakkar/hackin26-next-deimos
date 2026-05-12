import {
	deserializeReduxState,
	getDefaultReduxStateForHydration,
	getSerializedDefaultReduxStateForHydration,
	serializeReduxState,
	setDefaultReduxStateForHydration,
} from './hydrationState';

describe('hydrationState', () => {
	beforeEach(() => {
		setDefaultReduxStateForHydration({
			currencies: { byCode: {} },
			domainConfig: { isLoaded: false },
			productStore: { byId: {} },
		});
	});

	it('omits slices that match reducer defaults', () => {
		const defaultState = getDefaultReduxStateForHydration();

		const serialized = serializeReduxState({
			...defaultState,
			productStore: {
				byId: {
					'123': { id: 123, name: 'Test product' },
				},
			},
		});

		expect(serialized).toStrictEqual({
			productStore: {
				byId: {
					'123': { id: 123, name: 'Test product' },
				},
			},
		});
	});

	it('omits reference-equal default slices without stringifying them again', () => {
		const defaultState = getDefaultReduxStateForHydration();
		const stringifySpy = jest.spyOn(JSON, 'stringify');

		const serialized = serializeReduxState(defaultState);

		expect(serialized).toStrictEqual({});
		expect(stringifySpy).not.toHaveBeenCalled();

		stringifySpy.mockRestore();
	});

	it('omits structurally equal default slices using cached default serialization', () => {
		const serializedDefaults = getSerializedDefaultReduxStateForHydration();
		const stringifySpy = jest.spyOn(JSON, 'stringify');

		const serialized = serializeReduxState({
			currencies: { byCode: {} },
			domainConfig: { isLoaded: false },
			productStore: { byId: {} },
		});

		expect(serialized).toStrictEqual({});
		expect(stringifySpy).toHaveBeenCalledTimes(
			Object.keys(serializedDefaults).length,
		);

		stringifySpy.mockRestore();
	});

	it('restores reducer defaults on deserialize', () => {
		const defaultState = getDefaultReduxStateForHydration();

		const deserialized = deserializeReduxState({
			productStore: {
				byId: {
					'123': { id: 123 },
				},
			},
		});

		expect(deserialized).toMatchObject({
			...defaultState,
			productStore: {
				byId: {
					'123': { id: 123 },
				},
			},
		});
		expect(deserialized).toHaveProperty('currencies');
		expect(deserialized).toHaveProperty('domainConfig');
	});

	it('keeps non-empty legacy keys that are not part of reducer defaults', () => {
		const serialized = serializeReduxState({
			legacySlice: { value: true },
			emptyLegacySlice: {},
		});

		expect(serialized).toStrictEqual({
			legacySlice: { value: true },
		});
	});
});
