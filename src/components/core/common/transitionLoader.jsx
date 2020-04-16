/* Node Dependencies */
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

/* Components/Containers */
import PageLoader from 'Components/core/common/pageLoader';

const TransitionLoader = () => {
	const router = useRouter();
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		const handleStart = url => url !== router.pathname && setLoading(true);
		const handleComplete = url =>
			url !== router.pathname && setLoading(false);

		router.events.on('routeChangeStart', handleStart);
		router.events.on('routeChangeComplete', handleComplete);
		router.events.on('routeChangeError', handleComplete);

		return () => {
			router.events.off('routeChangeStart', handleStart);
			router.events.off('routeChangeComplete', handleComplete);
			router.events.off('routeChangeError', handleComplete);
		};
	});

	return loading && <PageLoader />;
};

export default TransitionLoader;
