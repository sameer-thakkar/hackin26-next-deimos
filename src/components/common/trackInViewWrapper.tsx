import React from 'react';

import { useScrollIntoView } from 'Hooks/useScrollIntoView';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

const rootMargin = PlatformUtils.isDesktop()
	? '0px 0px -250px 0px'
	: '0px 0px -200px 0px';

let hasFiredOnce = false;
const fireOnce = true;
const fireOnIntersectionOnly = true;
export const TrackScrollIntoView = ({
	callback,
	children,
}: {
	callback?: (ref: any) => void;
	children: React.ReactElement;
}) => {
	const ref = useScrollIntoView(
		debounce(([entry]: any) => {
			hasFiredOnce = fireOnce ? true : false;
			if (hasFiredOnce) return;
			if (entry.isIntersecting) {
				callback && callback(ref);
			} else if (!fireOnIntersectionOnly) {
				callback && callback(ref);
			}
		}, 300),
		{
			rootMargin,
		},
	);

	return React.cloneElement(children, {
		ref,
	});
};
