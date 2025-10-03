// Session storage utilities
export const createStorageKey = (bookingId: string) =>
	`custom_fields_${bookingId}`;

export const isBrowser = () => typeof window !== 'undefined';

export const saveToSessionStorage = (bookingId: string, data: any) => {
	if (!isBrowser()) return;

	try {
		const key = createStorageKey(bookingId);
		sessionStorage.setItem(key, JSON.stringify(data));
	} catch (error) {
		// Silently handle session storage errors
	}
};

export const loadFromSessionStorage = (bookingId: string) => {
	if (!isBrowser()) return null;

	try {
		const key = createStorageKey(bookingId);
		const stored = sessionStorage.getItem(key);
		return stored ? JSON.parse(stored) : null;
	} catch (error) {
		return null;
	}
};

export const clearSessionStorage = (bookingId: string) => {
	if (!isBrowser()) return;

	try {
		const key = createStorageKey(bookingId);
		sessionStorage.removeItem(key);
	} catch (error) {
		// Silently handle session storage errors
	}
};
