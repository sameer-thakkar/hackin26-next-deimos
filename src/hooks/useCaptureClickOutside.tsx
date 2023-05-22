import { MutableRefObject, useEffect } from 'react';

const useCaptureClickOutside = (
	elementRef: MutableRefObject<any>,
	outsideClickHandler: any,
	exceptionRefs: MutableRefObject<any>[] = [],
) => {
	useEffect(() => {
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	});

	const handleClickOutside = (event: any) => {
		let isException = false;
		exceptionRefs.forEach(ref => {
			isException =
				isException ||
				((ref as any).current &&
					(ref as any).current.contains(event.target));
		});
		if (
			elementRef.current &&
			!elementRef.current.contains(event.target) &&
			!isException
		) {
			outsideClickHandler(event);
		}
	};
};

export default useCaptureClickOutside;
