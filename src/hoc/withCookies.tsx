/*eslint-disable */
import React from 'react';
import cookies from 'nookies';

const withCookies = (WrappedComp: any) =>
	class extends React.Component {
		render() {
			return <WrappedComp {...this.props} cookies={cookies.get()} />;
		}
	};

export default withCookies;
