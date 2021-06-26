import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import {
	getCurrentPage,
	getUser,
	getUserFetchStatus,
	getWishlistCount,
} from 'Utils/stateUtils';
import { fetchUserDetails, signOut } from 'Thunks/user';
import HeaderUserBox from 'Components/common/headerUserBox';
import LoadingDots from 'Components/common/loadingDots';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { openLoginModal } from 'Actions/user';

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
			<div className='login-text' onClick={openModal}>
				<LSpan>{strings.CMN_SIGN_IN}</LSpan>
			</div>
		</div>
	) : (
		<LoadingDots />
	);
};

HeaderLogin.propTypes = {
	currentPage: PropTypes.string.isRequired,
	user: PropTypes.object,
	wishlistCount: PropTypes.number.isRequired,
	onSignOut: PropTypes.func.isRequired,
	checkoutFlow: PropTypes.bool,
	showWishlist: PropTypes.bool,
	onFetchUserDetails: PropTypes.func.isRequired,
	isFetchingUser: PropTypes.bool,
	cookies: PropTypes.object.isRequired,
	openModal: PropTypes.func.isRequired,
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
