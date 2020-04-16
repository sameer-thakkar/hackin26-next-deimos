import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import StateUtils from 'Utils/stateUtils';
import { fetchUserDetails, signOut } from 'Thunks/user';
import HeaderUserBox from 'Components/common/headerUserBox';
import { COOKIE } from 'Constants/constants';
import LoadingDots from 'Components/core/common/loadingDots';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { openLoginModal } from 'Actions/user';

class HeaderLoginBoxElement extends React.Component {
	componentDidMount() {
		const { onFetchUserDetails, cookies } = this.props;
		onFetchUserDetails({ cookies });
	}

	onSignOut = () => {
		const { onSignOut, cookies } = this.props;
		onSignOut({ cookies });
	};

	render() {
		const {
			user,
			wishlistCount,
			currentPage,
			showWishlist,
			cookies,
			isUserInfoLoading,
			openModal,
		} = this.props;
		const isSignedInCookie = cookies.get(COOKIE.IS_SIGNED_IN);
		if (user) {
			return (
				<HeaderUserBox
					user={user}
					onSignOut={this.onSignOut}
					wishlistCount={wishlistCount}
					currentPage={currentPage}
					showWishlist={showWishlist}
				/>
			);
		}
		return !isUserInfoLoading && !isSignedInCookie ? (
			<div className='header-login-box-wrapper'>
				<div className='login-text' onClick={openModal}>
					<LSpan>{strings.CMN_SIGN_IN}</LSpan>
				</div>
			</div>
		) : (
			<LoadingDots />
		);
	}
}

HeaderLoginBoxElement.propTypes = {
	currentPage: PropTypes.string.isRequired,
	user: PropTypes.object,
	wishlistCount: PropTypes.number.isRequired,
	onSignOut: PropTypes.func.isRequired,
	showWishlist: PropTypes.bool,
	onFetchUserDetails: PropTypes.func.isRequired,
	isFetchingUser: PropTypes.bool,
	cookies: PropTypes.object,
	openModal: PropTypes.func.isRequired,
	isUserInfoLoading: PropTypes.bool,
};

const mapStateToProps = state => ({
	currentPage: StateUtils.getCurrentPage(state),
	user: StateUtils.getUser(state),
	wishlistCount: StateUtils.getWishlistCount(state),
	isUserInfoLoading: StateUtils.getUserFetchStatus(state),
});

const mapDispatchToProps = {
	onSignOut: signOut,
	onFetchUserDetails: fetchUserDetails,
	openModal: openLoginModal,
};

const HeaderLoginBoxWrapper = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(HeaderLoginBoxElement),
);

export default HeaderLoginBoxWrapper;
