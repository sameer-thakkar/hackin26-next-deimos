import { useEffect, useRef, useState } from 'react';

export const useIsOverflowing = ({ isOpen }: { isOpen: boolean }) => {
	const elRef = useRef<HTMLDivElement | null>(null);
	const [isOverflowing, setIsOverflowing] = useState(false);

	useEffect(() => {
		if (elRef.current && !isOverflowing && isOpen) {
			setIsOverflowing(
				elRef.current.scrollHeight > elRef.current.clientHeight,
			);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen]);

	return {
		elRef,
		isOverflowing,
	};
};
