/*eslint-disable */
import React from 'react';
import hoistNonReactStatics from 'hoist-non-react-statics';
import cookies from 'nookies';

// TODO: use generic and define the return type
const withCookies = (WrappedComp: any) => {
	const WithCookies = (props: any) => {
		return <WrappedComp {...props} cookies={cookies.get()} />;
	};

	WithCookies.displayName = `withCookies(${
		WrappedComp.displayName || WrappedComp.name || 'Component'
	})`;

	return hoistNonReactStatics(WithCookies, WrappedComp);
};

export default withCookies;
