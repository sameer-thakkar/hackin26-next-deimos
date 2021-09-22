import React from 'react';

const useWindowSize = () => {
	function getSize() {
		return {
			width:
				typeof window !== 'undefined' ? window.innerWidth : undefined,
			height:
				typeof window !== 'undefined' ? window.innerHeight : undefined,
		};
	}

	const [windowSize, setWindowSize] = React.useState(getSize);

	React.useEffect(() => {
		if (typeof window === 'undefined') {
			return;
		}

		function handleResize() {
			setWindowSize(getSize());
		}

		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	}, []);

	return windowSize;
};

export default useWindowSize;
