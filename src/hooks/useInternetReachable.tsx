import { useEffect, useState } from 'react';

const useInternetReachable = (): boolean => {
	const [isOnline, setIsOnline] = useState(true);

	useEffect(() => {
		const handleOnline = () => {
			setIsOnline(true);
		};

		const handleOffline = () => {
			setIsOnline(false);
		};

		const handleReconnect = () => {
			setIsOnline(true);
		};

		setIsOnline(navigator.onLine);

		window.addEventListener('online', handleOnline);
		window.addEventListener('offline', handleOffline);
		window.addEventListener('focus', handleReconnect);

		return () => {
			window.removeEventListener('online', handleOnline);
			window.removeEventListener('offline', handleOffline);
			window.removeEventListener('focus', handleReconnect);
		};
	}, []);

	return isOnline;
};

export default useInternetReachable;
