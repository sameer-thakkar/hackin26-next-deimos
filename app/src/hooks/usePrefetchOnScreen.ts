import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import useOnScreen from 'Hooks/useOnScreen';

type TProps = {
	ref: React.RefObject<Element>;
	url: string;
};

export const usePrefetchOnScreen = ({ ref, url }: TProps) => {
	const router = useRouter();

	const isOnScreen = useOnScreen({
		ref,
		options: { threshold: 0.5 },
		disconnectAfterOneIntersection: true,
	});
	const [isPrefetched, setIsPrefetched] = useState(false);

	useEffect(() => {
		if (isOnScreen && !isPrefetched) {
			router.prefetch(url);
			setIsPrefetched(true);
		}
	}, [isOnScreen, isPrefetched, router, url]);

	return null;
};
