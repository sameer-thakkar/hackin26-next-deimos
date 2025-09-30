import { useEffect } from 'react';

export const useIOSNoBounceFocus = (
	inputRef: React.RefObject<HTMLInputElement>,
) => {
	useEffect(() => {
		const el = inputRef.current;
		if (!el) return;

		// On iOS, prevent Safari's built-in "pan to focus" and do our own focus.
		const onTouchStartCapture = (e: TouchEvent) => {
			e.preventDefault(); // stop Safari from auto-scrolling/panning

			try {
				(el as any).focus({ preventScroll: true });
			} catch {
				el.focus();
			}
		};

		el.addEventListener('touchstart', onTouchStartCapture, {
			capture: true,
			passive: false,
		});

		return () => {
			el.removeEventListener('touchstart', onTouchStartCapture, {
				capture: true,
			} as any);
		};
	}, [inputRef]);
};
