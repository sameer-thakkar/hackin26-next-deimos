import { useEffect } from 'react';

import { read, remove } from 'Utils/sessionStoreUtil';

/**
 * Reads a value from sessionStorage and automatically cleans it up on unmount and page reload
 * @param key - The sessionStorage key to read and clean up
 * @returns The value from sessionStorage, or null if not found
 */
export const useSessionStorageCleanup = (key: string): string | null => {
	const value = read(key);

	useEffect(() => {
		if (!value) {
			return;
		}

		const handleBeforeUnload = () => {
			remove(key);
		};

		window.addEventListener('beforeunload', handleBeforeUnload);

		return () => {
			window.removeEventListener('beforeunload', handleBeforeUnload);
			remove(key);
		};
	}, [key, value]);

	return value;
};
