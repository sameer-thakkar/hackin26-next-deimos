import { useEffect } from 'react';

type IScrollLockProps = {
	lockScroll: boolean;
};

// Custom hook that locks body scroll when on a particular event
export const useScrollLock = ({ lockScroll }: IScrollLockProps) => {
	useEffect(() => {
		const bodyRef = document.querySelector('body');
		if (!lockScroll || !bodyRef) return;
		bodyRef.classList.add('overflow-hidden');
		return () => {
			bodyRef.classList.remove('overflow-hidden');
		};
	}, [lockScroll]);
};
