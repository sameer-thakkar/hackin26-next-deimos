import { useEffect } from 'react';

const useClearSessionStorage = (key: string) => {
	useEffect(() => {
		const handleBeforeUnload = () => {
			sessionStorage.removeItem(key);
		};

		window.addEventListener('beforeunload', handleBeforeUnload);

		return () => {
			window.removeEventListener('beforeunload', handleBeforeUnload);
		};
	}, [key]);
};

export default useClearSessionStorage;
