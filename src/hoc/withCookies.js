/*eslint-disable */
import React from 'react';
import { fromJS } from 'immutable';
import cookies from 'nookies';

const withCookies = WrappedComp =>
	class extends React.Component {
		render() {
			return (
				<WrappedComp {...this.props} cookies={fromJS(cookies.get())} />
			);
		}
	};

export default withCookies;
