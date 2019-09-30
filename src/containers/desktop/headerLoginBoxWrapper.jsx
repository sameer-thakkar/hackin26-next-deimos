import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import StateUtils from 'Utils/stateUtils';
import { fetchUserDetails, signOut } from 'Thunks/user';
import HeaderLoginBox from 'Components/common/headerLoginBox';
import HeaderUserBox from 'Components/common/headerUserBox';
import { COOKIE } from 'Constants/constants';
import LoadingDots from 'Components/core/common/loadingDots';

class HeaderLoginBoxElement extends React.PureComponent {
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
			isFetchingUser,
		} = this.props;
		const isLoggedInCookie = cookies.get(COOKIE.IS_LOGGED_IN);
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
		return !isFetchingUser && !isLoggedInCookie ? (
			<HeaderLoginBox />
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
	cookies: PropTypes.instanceOf(Cookies).isRequired,
	onFetchUserDetails: PropTypes.func.isRequired,
	isFetchingUser: PropTypes.bool,
};

const mapStateToProps = state => ({
	currentPage: StateUtils.getCurrentPage(state),
	user: StateUtils.getUser(state),
	wishlistCount: StateUtils.getWishlistCount(state),
	isFetchingUser: StateUtils.getUserFetchStatus(state),
});

const mapDispatchToProps = dispatch => ({
	onSignOut: ({ cookies }) => {
		dispatch(signOut({ cookies }));
	},
	onFetchUserDetails: ({ cookies }) => {
		dispatch(fetchUserDetails({ cookies }));
	},
});

const HeaderLoginBoxWrapper = withCookies(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(HeaderLoginBoxElement),
);

export default HeaderLoginBoxWrapper;
