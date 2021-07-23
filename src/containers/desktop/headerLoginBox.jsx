import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import HeaderUserBox from 'Components/common/headerUserBox';
import LoadingDots from 'Components/common/loadingDots';
import { strings } from 'Constants/strings';

/* Utilities */
import {
	getCurrentPage,
	getUser,
	getUserFetchStatus,
	getWishlistCount,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';

/* Redux Store */
import { fetchUserDetails, signOut } from 'Thunks/user';
import { openLoginModal } from 'Actions/user';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const LoginText = styled.span`
	color: ${colors.GREY['66']};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
`;

const HeaderLogin = ({
	onFetchUserDetails,
	cookies,
	onSignOut,
	user,
	wishlistCount,
	currentPage,
	isUserInfoLoading,
	openModal,
	checkoutFlow,
	ignoreWishList,
}) => {
	React.useEffect(() => {
		onFetchUserDetails({ cookies });
	}, []);

	const handleSignInButtonClick = () => {
		trackEvent({
			eventName: 'Sign In Clicked Step1',
		});
		openModal();
	};
	if (user) {
		return (
			<HeaderUserBox
				user={user}
				onSignOut={() => onSignOut({ cookies })}
				wishlistCount={wishlistCount}
				currentPage={currentPage}
				checkoutFlow={checkoutFlow}
				ignoreWishList={ignoreWishList}
			/>
		);
	}

	return !isUserInfoLoading ? (
		<div className='header-login-box-wrapper'>
			<div className='login-text' onClick={handleSignInButtonClick}>
				<LoginText>{strings.CMN_SIGN_IN}</LoginText>
			</div>
		</div>
	) : (
		<LoadingDots />
	);
};

HeaderLogin.propTypes = {
	currentPage: PropTypes.string.isRequired,
	user: PropTypes.object,
	wishlistCount: PropTypes.number,
	onSignOut: PropTypes.func,
	checkoutFlow: PropTypes.bool,
	showWishlist: PropTypes.bool,
	onFetchUserDetails: PropTypes.func,
	isFetchingUser: PropTypes.bool,
	cookies: PropTypes.object,
	openModal: PropTypes.func,
	isUserInfoLoading: PropTypes.bool,
	isSelfCreditProduct: PropTypes.bool,
	ignoreWishList: PropTypes.bool,
};

const mapStateToProps = state => ({
	currentPage: getCurrentPage(state),
	user: getUser(state),
	wishlistCount: getWishlistCount(state),
	isUserInfoLoading: getUserFetchStatus(state),
});

const mapDispatchToProps = {
	onSignOut: signOut,
	onFetchUserDetails: fetchUserDetails,
	openModal: openLoginModal,
};

const HeaderLoginBox = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(HeaderLogin),
);

export default HeaderLoginBox;
