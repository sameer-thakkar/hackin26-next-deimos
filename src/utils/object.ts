export type TRecord = Record<string | number | symbol, unknown>;

export const pickByKeys = <T extends TRecord, K extends keyof T>(
	obj: T,
	keys: K[],
) => {
	return keys.reduce(
		(newObj, key) => ({ ...newObj, [key]: obj[key] }),
		{} as Pick<T, K>,
	);
};
