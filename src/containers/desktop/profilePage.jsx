import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { browserHistory, Link } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import EnvUtils from 'Utils/envUtils';
import ImageUtils from 'Utils/imageUtils';
import StateUtils from 'Utils/stateUtils';
import UrlUtils from 'Utils/urlUtils';
import Analytics from 'Utils/analytics';
import { CITIES, PAGE_TYPES } from 'Constants/constants';
import { changePage } from 'Actions/page';
import { fetchProductList } from 'Thunks/productList';
import { fetchCurrencies } from 'Thunks/currency';
import {
	fetchUserDetails,
	resetAffiliatePassword,
	signOut,
	updateAffiliateDetails,
} from 'Thunks/user';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import EmbedSVG from 'Components/core/common/embedSVG';
import BookingsPage from './bookingsPage';
import VerticalProductCards from 'Components/desktop/verticalProductCards';
import ResetPassword from 'Components/desktop/resetPassword';
import WishlistModal from 'Components/desktop/wishlistModal';
import AffiliatesPreferences from 'Components/desktop/AffiliatesPreferences';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import profilePageSvg from '../../../static/svg/profile-page.svg';

const LINK_OPTIONS = {
	BOOKING: 'BOOKING',
	EARN_CREDITS: 'EARN_CREDITS',
	ABOUT_HEADOUT: 'ABOUT_HEADOUT',
	PRICE_MARKUP: 'PRICE_MARKUP',
	SIGN_OUT: 'SIGN_OUT',
	RESET_PASSWORD: 'RESET_PASSWORD',
};

class ProfilePageElements extends React.PureComponent {
	static propTypes = {
		onMountDispatch: PropTypes.func,
		user: PropTypes.object,
		onSignOut: PropTypes.func,
		onResetAffiliatePassword: PropTypes.func,
		location: PropTypes.object.isRequired,
		currentCityCode: PropTypes.string,
		recommendedProductIds: PropTypes.instanceOf(List).isRequired,
		onUpdateAffiliateDetails: PropTypes.func.isRequired,
		currenciesMap: PropTypes.object,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		resetPassword: PropTypes.object,
	};

	componentDidMount() {
		if (!EnvUtils.isServer()) {
			const {
				onMountDispatch,
				currentCityCode,
				cookies,
				user,
			} = this.props;
			onMountDispatch({ cityCode: currentCityCode, cookies });
			if (user) {
				Analytics.sendPageView({ pageType: PAGE_TYPES.PROFILE_PAGE });
			} else {
				browserHistory.replace('/');
			}
		}
	}

	onSignOut = () => {
		this.props.onSignOut({ cookies: this.props.cookies });
		browserHistory.replace('/');
	};

	getSvg = symbolId => <EmbedSVG path={profilePageSvg} symbolID={symbolId} />;

	getActiveTab = () =>
		LINK_OPTIONS[this.props.location.query.nav] || LINK_OPTIONS.BOOKING;

	getUserImage() {
		const { name, imageUrl } = this.props.user;
		return (
			<div className='user-image'>
				{imageUrl ? (
					<img
						alt={name}
						src={ImageUtils.getLargerFacebookImage(
							'320',
							'320',
							imageUrl,
						)}
					/>
				) : (
					this.getSvg('defaultUserImage')
				)}
			</div>
		);
	}

	getReferralToken() {
		const { user } = this.props;
		if (user) {
			return user.get('referralToken');
		}
		return '';
	}

	getBannerSection = () => {
		const {
			user: {
				name,
				email,
				walletCredits,
				walletCurrency: { localSymbol },
			},
		} = this.props;
		return (
			<div className='banner-section-wrapper'>
				<div className='horizontal-content'>
					<div className='user-info'>
						<div className='upper-text'>
							<span>{name}</span>
						</div>
						<div className='bottom-text'>
							<span>{email}</span>
						</div>
					</div>
					<div className='horizontal-items-section'>
						<div className='item wallet'>
							<div className='upper-text'>
								<span>{`${localSymbol} ${walletCredits}`}</span>
							</div>
							<div className='bottom-text'>
								<span>Wallet</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	};

	getLeftNavigationSection = () => {
		const activeTab = this.getActiveTab();
		const { affiliateDetails, userProfileType } = this.props.user;
		return (
			<div className='profile-left-navigation'>
				<div className='content-wrapper'>
					{this.getUserImage()}
					<div className='navigation-links-wrapper'>
						<div className='nav-links'>
							<div
								className={
									activeTab === LINK_OPTIONS.BOOKING
										? 'one-tab active'
										: 'one-tab'
								}
								onClick={() =>
									browserHistory.replace(
										`/profile/bookings?nav=${LINK_OPTIONS.BOOKING}`,
									)
								}
							>
								<div className='svg-icon need-stroke'>
									{this.getSvg('nav-booking')}
								</div>
								<div className='text'>
									<LSpan>
										{strings.UPP_TABS.RESERVATIONS}
									</LSpan>
								</div>
							</div>
							{/*<div
							className={activeTab === LINK_OPTIONS.EARN_CREDITS ? 'one-tab active' : 'one-tab'}
							onClick={() => browserHistory.replace(`/profile/bookings?nav=${LINK_OPTIONS.EARN_CREDITS}`)}
						>
							<div className='svg-icon need-stroke'>
								{this.getSvg('nav-credits')}
							</div>
							<div className='text'>
								<LSpan>
									{strings.UPP_TABS.CREDITS}
								</LSpan>
							</div>
						</div>*/}
							{userProfileType === 'AFFILIATE' &&
							affiliateDetails.get('markUpEnabled') === true ? (
								<div
									className={
										activeTab === LINK_OPTIONS.PRICE_MARKUP
											? 'one-tab active'
											: 'one-tab'
									}
									onClick={() =>
										browserHistory.replace(
											`/profile/bookings?nav=${LINK_OPTIONS.PRICE_MARKUP}`,
										)
									}
								>
									<div className='svg-icon'>
										{this.getSvg('price-markup')}
									</div>
									<div className='text'>
										<span>Price Markup</span>
									</div>
								</div>
							) : null}
							{userProfileType === 'AFFILIATE' ? (
								<div
									className={
										activeTab ===
										LINK_OPTIONS.RESET_PASSWORD
											? 'one-tab active'
											: 'one-tab'
									}
									onClick={() =>
										browserHistory.replace(
											`/profile/bookings?nav=${LINK_OPTIONS.RESET_PASSWORD}`,
										)
									}
								>
									<div className='svg-icon'>
										{this.getSvg('reset-password')}
									</div>
									<div className='text'>
										<span>Reset Password</span>
									</div>
								</div>
							) : null}
							<div
								className={
									activeTab === LINK_OPTIONS.SIGN_OUT
										? 'one-tab active'
										: 'one-tab'
								}
								onClick={this.onSignOut}
							>
								<div className='svg-icon'>
									{this.getSvg('nav-sign-out')}
								</div>
								<div className='text'>
									<LSpan>{strings.UPP_TABS.SIGN_OUT}</LSpan>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	};

	getMiddleContentSection = () => {
		const {
			location,
			currentCityCode,
			user,
			onUpdateAffiliateDetails,
			currenciesMap,
			resetPassword,
			onResetAffiliatePassword,
		} = this.props;
		const activeTab = this.getActiveTab();
		switch (activeTab) {
			case LINK_OPTIONS.BOOKING: {
				return (
					<BookingsPage
						location={location}
						currentCityCode={currentCityCode}
					/>
				);
			}
			/*case LINK_OPTIONS.EARN_CREDITS: {
				return (
					<EarnCreditsSection user={this.props.user} />
				);
			}*/
			case LINK_OPTIONS.PRICE_MARKUP: {
				return (
					<div className='modal-content'>
						<AffiliatesPreferences
							user={user}
							updateAffiliateDetails={onUpdateAffiliateDetails}
							currenciesMap={currenciesMap}
						/>
					</div>
				);
			}
			case LINK_OPTIONS.RESET_PASSWORD: {
				return (
					<ResetPassword
						user={user}
						resetPassword={resetPassword}
						resetAffiliatePassword={onResetAffiliatePassword}
					/>
				);
			}
			default:
				return <BookingsPage location={location} />;
		}
	};

	getRightSection = () => (
		<div className='profile-right-section'>
			<div className='section-title'>
				<div className='title'>{strings.PP_TRENDING}</div>
				<div className='view-all-link'>
					<Link
						className='view-all-link'
						to={`/tours/${UrlUtils.getWebPathString(
							this.props.currentCityCode || CITIES.NEW_YORK,
						)}?sort-type=RECOMMENDED`}
						rel='noopener noreferrer'
					>
						<LSpan>{strings.CMN_VIEW_ALL}</LSpan>
					</Link>
				</div>
			</div>
			<VerticalProductCards
				productIds={this.props.recommendedProductIds.take(5)}
				showCityName={true}
			/>
		</div>
	);

	render() {
		const { user } = this.props;
		return (
			<div className='profile-page-desktop-wrapper'>
				{user ? (
					<div>
						{this.getBannerSection()}
						<div className='profile-content-wrapper'>
							{this.getLeftNavigationSection()}
							<div className='profile-middle-section'>
								{this.getMiddleContentSection()}
							</div>
							{this.getRightSection()}
						</div>
					</div>
				) : (
					<div className='logged-out-profile-page'>
						<div className='header-background' />
					</div>
				)}
				<WishlistModal />
			</div>
		);
	}
}

const mapStateToProps = state => {
	const currentCityCode = StateUtils.getCurrentCityCode(state);
	let recommendedProductIds = new List();
	if (currentCityCode) {
		recommendedProductIds =
			state.getIn([
				'productList',
				currentCityCode,
				'sort-type=RECOMMENDED',
				'productIdList',
			]) || new List();
	} else {
		recommendedProductIds = StateUtils.getProductIdListFromState(
			state,
			'RECOMMENDED',
		);
	}
	const currenciesMap = StateUtils.getCurrenciesMap(state) || new Map();
	return {
		user: StateUtils.getUser(state),
		resetPassword: StateUtils.getResetPassword(state),
		currentCityCode,
		currenciesMap,
		recommendedProductIds,
	};
};

const mapDispatchToProps = dispatch => ({
	onMountDispatch({ cityCode, cookies }) {
		dispatch(changePage(PAGE_TYPES.PROFILE_PAGE));
		dispatch(fetchUserDetails({ cookies }));
		dispatch(fetchCurrencies());
		if (cityCode) {
			dispatch(
				fetchProductList({ cityCode, params: 'sort-type=RECOMMENDED' }),
			);
		} else {
			dispatch(
				fetchProductList({
					cityCode: 'DUBAI',
					params: 'sort-type=RECOMMENDED',
				}),
			);
			dispatch(
				fetchProductList({
					cityCode: 'PARIS',
					params: 'sort-type=RECOMMENDED',
				}),
			);
			dispatch(
				fetchProductList({
					cityCode: 'NEW_YORK',
					params: 'sort-type=RECOMMENDED',
				}),
			);
		}
	},
	onSignOut: ({ cookies }) => {
		dispatch(signOut({ cookies }));
	},
	onUpdateAffiliateDetails: val => {
		dispatch(updateAffiliateDetails(val));
	},
	onResetAffiliatePassword: data => {
		dispatch(resetAffiliatePassword(data));
	},
});

const getTitle = () => 'Headout: Profile Page';
/* eslint-disable max-len */
const getMetaDescription = () =>
	'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
/* eslint-enable max-len */
const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/profile`;

const isNoIndex = () => true;

const fetchData = ({ store, req, cookies }) =>
	store.dispatch(fetchUserDetails({ req, cookies }));

const connectProfilePage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const asProfileServerPage = asDesktopServerPage({
	isNoIndex,
	getTitle,
	getMetaDescription,
	getCanonicalUrl,
	preRender: fetchData,
});

const ProfilePage = asProfileServerPage(
	connectProfilePage(ProfilePageElements),
);

export default withCookies(ProfilePage);
