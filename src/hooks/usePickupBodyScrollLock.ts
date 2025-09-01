import { useEffect, useRef } from 'react';

// Dedicated body scroll lock for pickup flows (iOS-friendly, minimal blast radius)
export const usePickupBodyScrollLock = (lockScroll: boolean = false) => {
	const scrollYRef = useRef<number>(0);

	useEffect(() => {
		if (typeof window === 'undefined' || !window.document) return;

		if (lockScroll) {
			scrollYRef.current = window.scrollY || window.pageYOffset || 0;

			const body = document.body as HTMLBodyElement;
			const docEl = document.documentElement as HTMLElement;

			body.style.position = 'fixed';
			body.style.top = `-${scrollYRef.current}px`;
			body.style.left = '0';
			body.style.right = '0';
			body.style.width = '100%';
			body.style.touchAction = 'none';
			docEl.style.overscrollBehaviorY = 'none';

			body.classList.add('overflow-hidden');

			return () => {
				const top = body.style.top;
				body.style.position = '';
				body.style.top = '';
				body.style.left = '';
				body.style.right = '';
				body.style.width = '';
				body.style.touchAction = '';
				docEl.style.overscrollBehaviorY = '';
				body.classList.remove('overflow-hidden');

				const y = top ? parseInt(top.replace('px', ''), 10) : 0;
				if (!Number.isNaN(y)) {
					window.scrollTo(0, Math.abs(y));
				}
			};
		}
	}, [lockScroll]);
};
