import React from 'react';

import { useScrollIntoView } from 'Hooks/useScrollIntoView';
import PlatformUtils from 'Utils/platformUtils';

const rootMargin = PlatformUtils.isDesktop()
	? '0px 0px -250px 0px'
	: '0px 0px -200px 0px';

export const TrackScrollIntoView = <C extends unknown>({
	callback,
	children,
}: {
	callback: C;
	children: React.ReactElement;
}) => {
	const ref = useScrollIntoView(callback, {
		rootMargin,
	});
	return React.cloneElement(children, {
		ref,
	});
};
