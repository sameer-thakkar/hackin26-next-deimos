/**
 * Recursively replace `undefined` with `null` so values pass Next.js
 * `isSerializableProps` checks (used for all GSSP return values, not only
 * Redux `initialState`). Zustand snapshots and API-shaped objects often
 * contain nested `undefined`, which breaks client-side `_next/data` responses.
 *
 * Reference-preserving: subtrees that contain no `undefined` are returned
 * as-is (no clone). Only the path from the root to each `undefined` leaf
 * is reallocated. For large Redux/Zustand snapshots — where the vast
 * majority of nodes have no `undefined` — this avoids the per-node
 * `Object.entries` / `.map` / `Object.fromEntries` allocation chain that
 * the naive implementation pays for every nested object.
 */
export const sanitizeUndefinedForNextJson = (value: unknown): unknown => {
	if (value === undefined) return null;
	if (value === null || typeof value !== 'object') return value;

	if (Array.isArray(value)) {
		let out: unknown[] | null = null;
		for (let i = 0; i < value.length; i++) {
			const v = value[i];
			const next = sanitizeUndefinedForNextJson(v);
			if (out === null) {
				if (next !== v) {
					out = value.slice(0, i);
					out.push(next);
				}
			} else {
				out.push(next);
			}
		}
		return out ?? value;
	}

	const source = value as Record<string, unknown>;
	const keys = Object.keys(source);
	let out: Record<string, unknown> | null = null;
	for (let i = 0; i < keys.length; i++) {
		const k = keys[i];
		const v = source[k];
		const next = sanitizeUndefinedForNextJson(v);
		if (out === null) {
			if (next !== v) {
				out = {};
				for (let j = 0; j < i; j++) {
					const prevKey = keys[j];
					out[prevKey] = source[prevKey];
				}
				out[k] = next;
			}
		} else {
			out[k] = next;
		}
	}
	return out ?? source;
};
