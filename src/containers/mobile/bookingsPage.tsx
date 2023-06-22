import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import PageLoader from 'Components/common/pageLoader';

import { getUser } from 'Utils/stateUtils';

import { fetchUserDetails } from 'Thunks/user';

import { COOKIE } from 'Constants/constants';

const MyBookingsScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.MyBookingsScreen),
);

type BookingsPageComponentProps = {
	onMountDispatch?: (...args: any[]) => any;
	user?: any;
	cookies?: any;
};

const BookingsPageWrapper = styled.div`
	margin-top: 57px;
`;

class BookingsPageComponent extends React.Component<BookingsPageComponentProps> {
	componentDidMount() {
		const { onMountDispatch, cookies } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch({ cookies });
		if (!cookies?.[COOKIE.IS_SIGNED_IN]) {
			Router.replace('/');
		}
	}
	render() {
		const { user } = this.props;
		if (!user) {
			return <PageLoader />;
		}

		return (
			<BookingsPageWrapper>
				<MyBookingsScreen />
			</BookingsPageWrapper>
		);
	}
}

const mapStateToProps = (state: any) => {
	return {
		user: getUser(state),
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error
	onMountDispatch({ cookies }) {
		// @ts-expect-error
		dispatch(fetchUserDetails({ cookies }));
	},
});

const connectBookingsPage = connect(mapStateToProps, mapDispatchToProps);

const BookingsPage = connectBookingsPage(BookingsPageComponent);

export default withCookies(BookingsPage);
