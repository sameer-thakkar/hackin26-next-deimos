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
import { COOKIE } from 'Constants/constants';
import LoadingDots from 'Components/common/loadingDots';
import LSpan from 'Components/common/localizedTags/localizedSpan';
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
			cookies,
			isUserInfoLoading,
			openModal,
			checkoutFlow,
			isSelfCreditProduct,
			ignoreWishList,
		} = this.props;
		const isSignedInCookie = cookies.get(COOKIE.IS_SIGNED_IN);
		if (user) {
			return (
				<HeaderUserBox
					user={user}
					onSignOut={this.onSignOut}
					wishlistCount={wishlistCount}
					currentPage={currentPage}
					checkoutFlow={checkoutFlow}
					ignoreWishList={ignoreWishList}
				/>
			);
		}
		return !isUserInfoLoading && !isSignedInCookie ? (
			<div className='header-login-box-wrapper'>
				<div className='login-text' onClick={openModal}>
					<LSpan>
						{isSelfCreditProduct
							? strings.SELF_CREDIT_SECTION.CONFIRMATION_PAGE
									.CTA_TEXT
							: strings.CMN_SIGN_IN}
					</LSpan>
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

const HeaderLoginBoxWrapper = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(HeaderLoginBoxElement),
);

export default HeaderLoginBoxWrapper;
