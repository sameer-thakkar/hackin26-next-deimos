/*eslint-disable */
import React from 'react';
import cookies from 'nookies';

const withCookies = WrappedComp =>
	(class extends React.Component {
		render() {
			return <WrappedComp {...this.props} cookies={cookies.get()} />;
		}
	});

export default withCookies;
