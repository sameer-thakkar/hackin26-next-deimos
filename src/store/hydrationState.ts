import { sanitizeUndefinedForNextJson } from 'Utils/sanitizeNextSerializable';

type TSerializableState = Record<string, unknown>;
type TSerializedDefaultState = Record<string, string | undefined>;

const stringify = (value: unknown) => JSON.stringify(value);

const isEmptyObject = (value: unknown) =>
	Boolean(
		value &&
			typeof value === 'object' &&
			!Array.isArray(value) &&
			Object.keys(value).length === 0,
	);

const shouldOmitHydrationSlice = (
	key: string,
	value: unknown,
	defaultState: TSerializableState,
	serializedDefaultState: TSerializedDefaultState,
) => {
	if (typeof value === 'undefined') return true;

	const defaultValue = defaultState[key];
	if (typeof defaultValue !== 'undefined') {
		if (value === defaultValue) return true;
		return stringify(value) === serializedDefaultState[key];
	}

	return isEmptyObject(value);
};

const serializeDefaultState = (
	state: TSerializableState,
): TSerializedDefaultState =>
	Object.fromEntries(
		Object.entries(state).map(([key, value]) => [key, stringify(value)]),
	);

/**
 * Keeps __NEXT_DATA__ focused on state that differs from reducer defaults.
 * Missing slices are restored by deserializeReduxState before store creation.
 */
export const serializeReduxState = (state: unknown): TSerializableState => {
	const sanitizedState = sanitizeUndefinedForNextJson(
		state,
	) as TSerializableState;
	const defaultState = getDefaultReduxStateForHydration();
	const serializedDefaultState = getSerializedDefaultReduxStateForHydration();

	return Object.fromEntries(
		Object.entries(sanitizedState).filter(
			([key, value]) =>
				!shouldOmitHydrationSlice(
					key,
					value,
					defaultState,
					serializedDefaultState,
				),
		),
	);
};

export const deserializeReduxState = (state: unknown): TSerializableState => ({
	...getDefaultReduxStateForHydration(),
	...((state ?? {}) as TSerializableState),
});

let defaultReduxState: TSerializableState = {};
let serializedDefaultReduxState: TSerializedDefaultState = {};

export const setDefaultReduxStateForHydration = (state: unknown) => {
	defaultReduxState = sanitizeUndefinedForNextJson(
		state ?? {},
	) as TSerializableState;
	serializedDefaultReduxState = serializeDefaultState(defaultReduxState);
};

export const getDefaultReduxStateForHydration = () => defaultReduxState;

export const getSerializedDefaultReduxStateForHydration = () =>
	serializedDefaultReduxState;
