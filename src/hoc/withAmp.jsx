import React from 'react';
import { useAmp } from 'next/amp';

export default function withAmp(Component) {
	return function WithAmpComponent(props) {
		const isAmp = useAmp();
		return <Component {...props} amp={isAmp} />;
	};
}
