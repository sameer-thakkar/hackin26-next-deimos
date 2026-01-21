import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Router from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import { BrandLoader } from 'Components/common/brandLoader';

import { getCurrentLanguageCode, getUser } from 'Utils/stateUtils';

import { fetchUserDetails } from 'Thunks/user';

import { COOKIE } from 'Constants/constants';

const MyBookingsScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.MyBookingsScreen),
);

type BookingsPageComponentProps = {
	onMountDispatch?: (...args: any[]) => any;
	user?: any;
	cookies?: any;
	languageCode: string;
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
		const { user, languageCode } = this.props;
		if (!user) {
			return <BrandLoader isLoading />;
		}

		return (
			<BookingsPageWrapper>
				<MyBookingsScreen // @ts-expect-error Type 'string' is not assignable to type 'TLanguageCode'.
					language={languageCode}
					serviceName='Deimos'
				/>
			</BookingsPageWrapper>
		);
	}
}

const mapStateToProps = (state: any) => {
	return {
		user: getUser(state),
		languageCode: getCurrentLanguageCode(state),
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error
	onMountDispatch({ cookies }) {
		dispatch(fetchUserDetails({ cookies }));
	},
});

const connectBookingsPage = connect(mapStateToProps, mapDispatchToProps);

const BookingsPage = connectBookingsPage(BookingsPageComponent);

export default withCookies(BookingsPage);
