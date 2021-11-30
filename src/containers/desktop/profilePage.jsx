import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { connect } from 'react-redux';
import { List } from 'immutable';
import Router from 'next/router';
import withCookies from 'HOC/withCookies';
import { getLargerFacebookImage } from 'Utils/imageUtils';
import {
	getCurrenciesMap,
	getCurrentCityCode,
	getHost,
	getProductIdListFromState,
	getResetPassword,
	getUser,
} from 'Utils/stateUtils';
import { trackPageView } from 'Utils/analytics';
import {
	CITIES,
	COOKIE,
	PAGE_TYPE,
	PROFILE_PAGE_TAB,
	SORT_TYPE,
} from 'Constants/constants';
import { getWebPathString } from 'Utils/urlUtils';
import { changePage } from 'Actions/page';
import { fetchProductList } from 'Thunks/productList';
import { fetchCurrencies } from 'Thunks/currency';
import {
	fetchUserDetails,
	resetAffiliatePassword,
	signOut,
	updateAffiliateDetails,
} from 'Thunks/user';
import EmbedSVG from 'Components/common/embedSVG';
import BookingsPage from './bookingsPage';
import VerticalProductCards from 'Components/desktop/verticalProductCards';
import ResetPassword from 'Components/desktop/resetPassword';
import WishlistModal from 'Components/desktop/wishlistModal';
import AffiliatesPreferences from 'Components/common/affiliatesPreferences';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import ProfilePageSvg from 'Static/svg/profile-page.svg';
import HelmetUtilities from 'Utils/helmetUtils';
import CreditsSection from 'Components/common/creditsSection';
import Conditional from 'Components/common/conditional';
import { formatPrice } from 'Utils/gen';
import PageLoader from 'Components/common/pageLoader';
import { getWhitelistedCategoryIds } from 'Utils/hostUtils';

class ProfilePageElements extends React.Component {
	static propTypes = {
		onMountDispatch: PropTypes.func,
		user: PropTypes.object,
		onSignOut: PropTypes.func,
		onResetAffiliatePassword: PropTypes.func,
		location: PropTypes.object,
		currentCityCode: PropTypes.string,
		recommendedProductIds: PropTypes.instanceOf(List),
		onUpdateAffiliateDetails: PropTypes.func,
		currenciesMap: PropTypes.object,
		cookies: PropTypes.object,
		resetPassword: PropTypes.object,
		params: PropTypes.object,
	};

	componentDidMount() {
		const { onMountDispatch, currentCityCode, cookies } = this.props;
		onMountDispatch({ cityCode: currentCityCode, cookies });
		if (cookies.get(COOKIE.IS_SIGNED_IN)) {
			trackPageView({
				pageType: PAGE_TYPE.ACCOUNT,
			});
		} else {
			Router.replace('/');
		}
	}

	onSignOut = () => {
		const { onSignOut, cookies } = this.props;
		onSignOut({ cookies });
		Router.replace('/');
	};

	getSvg = symbolId => <EmbedSVG path={ProfilePageSvg} symbolID={symbolId} />;

	getActiveTab = () =>
		this.props.params.profileTypePage || PROFILE_PAGE_TAB.BOOKING;

	getUserImage = () => {
		const { name, imageUrl } = this.props.user;
		return (
			<div className='user-image'>
				{imageUrl ? (
					<img
						alt={name}
						src={getLargerFacebookImage('320', '320', imageUrl)}
					/>
				) : (
					this.getSvg('defaultUserImage')
				)}
			</div>
		);
	};

	getBannerSection = () => {
		const {
			user: { name, email, walletCredits, walletCurrency },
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
					<Conditional
						if={this.getActiveTab() !== PROFILE_PAGE_TAB.CREDITS}
					>
						<div className='horizontal-items-section'>
							<div className='item wallet'>
								<div className='upper-text'>
									<span>
										{formatPrice(
											walletCredits,
											walletCurrency,
										)}
									</span>
								</div>
								<div className='bottom-text'>
									<LSpan>{strings.UPP_TABS.CREDITS}</LSpan>
								</div>
							</div>
						</div>
					</Conditional>
				</div>
			</div>
		);
	};

	getLeftNavigationSection = () => {
		const activeTab = this.getActiveTab();
		const { location, user } = this.props;
		const { query } = location;
		const { lang } = query;
		const { affiliateDetails, userProfileType } = user;
		return (
			<div className='profile-left-navigation'>
				<div className='content-wrapper'>
					{this.getUserImage()}
					<div className='navigation-links-wrapper'>
						<div className='nav-links'>
							<Link
								href={{
									pathname: `${
										lang ? '/[lang]' : ''
									}/profile/[profileTypePage]`,
									query,
								}}
								as={{
									pathname: `${
										lang ? `/${lang}` : ''
									}/profile/${PROFILE_PAGE_TAB.BOOKING}`,
									query,
								}}
							>
								<div
									className={
										activeTab === PROFILE_PAGE_TAB.BOOKING
											? 'one-tab active'
											: 'one-tab'
									}
								>
									<div className='svg-icon need-stroke'>
										{this.getSvg('reservations')}
									</div>
									<div className='text'>
										<LSpan>
											{strings.UPP_TABS.RESERVATIONS}
										</LSpan>
									</div>
								</div>
							</Link>
							<Link
								href={{
									pathname: `${
										lang ? '/[lang]' : ''
									}/profile/[profileTypePage]`,
									query,
								}}
								as={{
									pathname: `${
										lang ? `/${lang}` : ''
									}/profile/${PROFILE_PAGE_TAB.CREDITS}`,
									query,
								}}
							>
								<div
									className={
										activeTab === PROFILE_PAGE_TAB.CREDITS
											? 'one-tab active'
											: 'one-tab'
									}
								>
									<div className='svg-icon need-stroke'>
										{this.getSvg('wallet')}
									</div>
									<div className='text'>
										<LSpan>
											{strings.UPP_TABS.CREDITS}
										</LSpan>
									</div>
								</div>
							</Link>
							{userProfileType === 'DISTRIBUTION_PARTNER' &&
							affiliateDetails.get('markUpEnabled') === true ? (
								<div
									className={
										activeTab ===
										PROFILE_PAGE_TAB.PRICE_MARKUP
											? 'one-tab active'
											: 'one-tab'
									}
									onClick={() =>
										Router.replace(
											`${
												lang ? '/[lang]' : ''
											}/profile/[profileTypePage]`,
											`${
												lang ? `/${lang}` : ''
											}/profile/${
												PROFILE_PAGE_TAB.PRICE_MARKUP
											}`,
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
							{userProfileType === 'DISTRIBUTION_PARTNER' ? (
								<div
									className={
										activeTab ===
										PROFILE_PAGE_TAB.RESET_PASSWORD
											? 'one-tab active'
											: 'one-tab'
									}
									onClick={() =>
										Router.replace(
											`${
												lang ? '/[lang]' : ''
											}/profile/[profileTypePage]`,
											`${
												lang ? `/${lang}` : ''
											}/profile/${
												PROFILE_PAGE_TAB.RESET_PASSWORD
											}`,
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
									activeTab === PROFILE_PAGE_TAB.SIGN_OUT
										? 'one-tab active'
										: 'one-tab'
								}
								onClick={this.onSignOut}
							>
								<div className='svg-icon need-stroke'>
									{this.getSvg('sign-out')}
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
			case PROFILE_PAGE_TAB.BOOKING: {
				return (
					<BookingsPage
						location={location}
						currentCityCode={currentCityCode}
					/>
				);
			}
			case PROFILE_PAGE_TAB.CREDITS: {
				return <CreditsSection />;
			}
			case PROFILE_PAGE_TAB.PRICE_MARKUP: {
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
			case PROFILE_PAGE_TAB.RESET_PASSWORD: {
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

	getRightSection = () => {
		const {
			location: {
				query: { lang },
			},
			host,
		} = this.props;
		if (getWhitelistedCategoryIds({ host })) return null;
		return (
			<div className='profile-right-section'>
				<div className='section-title'>
					<div className='title'>{strings.PP_TRENDING}</div>
					<div className='view-all-link'>
						<Link
							href={`${
								lang && lang !== 'en' ? '/[lang]' : ''
							}/tours/[city]?sort-type=${SORT_TYPE.RECOMMENDED}`}
							as={`${
								lang && lang !== 'en' ? `/${lang}` : ''
							}/tours/${getWebPathString(
								this.props.currentCityCode || CITIES.NEW_YORK,
							)}?sort-type=${SORT_TYPE.RECOMMENDED}`}
						>
							<a
								className='view-all-link'
								rel='noopener noreferrer'
							>
								<LSpan>{strings.CMN_SEE_ALL}</LSpan>
							</a>
						</Link>
					</div>
				</div>
				<VerticalProductCards
					productIds={this.props.recommendedProductIds.take(5)}
					showCityName={true}
				/>
			</div>
		);
	};

	validateTab = () => {
		const {
			params: { profileTypePage, lang },
			location,
		} = this.props;
		const { query } = location;
		const validTab =
			profileTypePage &&
			Object.values(PROFILE_PAGE_TAB).includes(profileTypePage)
				? profileTypePage
				: PROFILE_PAGE_TAB.BOOKING;
		const validatedLocation = {
			pathname: `${lang ? `/${lang}` : ''}/profile/${validTab}`,
			query,
		};
		const validatedLocationHref = {
			pathname: `${lang ? '/[lang]' : ''}/profile/[profileTypePage]`,
			query,
		};
		Router.replace(validatedLocationHref, validatedLocation);
	};

	render() {
		const { user, helmetFunctions } = this.props;
		if (!user) return <PageLoader />;
		return (
			<div className='profile-page-desktop-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div>
					{this.getBannerSection()}
					<div
						className={`profile-content-wrapper ${
							this.getActiveTab() === PROFILE_PAGE_TAB.CREDITS
								? 'credits-section-wrapper'
								: ''
						}`}
					>
						{this.getLeftNavigationSection()}
						<div className='profile-middle-section'>
							{this.getMiddleContentSection()}
						</div>
						{this.getRightSection()}
					</div>
				</div>
				<WishlistModal />
			</div>
		);
	}
}

const mapStateToProps = state => {
	const currentCityCode = getCurrentCityCode(state);
	let recommendedProductIds = new List();
	if (currentCityCode) {
		recommendedProductIds =
			state.getIn([
				'productList',
				currentCityCode,
				`sort-type=${SORT_TYPE.RECOMMENDED}`,
				'productIdList',
			]) || new List();
	} else {
		recommendedProductIds = getProductIdListFromState(state, 'RECOMMENDED');
	}
	const currenciesMap = getCurrenciesMap(state) || new Map();
	return {
		user: getUser(state),
		host: getHost(state),
		resetPassword: getResetPassword(state),
		currentCityCode,
		currenciesMap,
		recommendedProductIds,
	};
};

const mapDispatchToProps = dispatch => ({
	onMountDispatch({ cityCode, cookies }) {
		dispatch(changePage(PAGE_TYPE.ACCOUNT));
		dispatch(fetchUserDetails({ cookies }));
		dispatch(fetchCurrencies());
		if (cityCode) {
			dispatch(
				fetchProductList({
					cityCode,
					params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				}),
			);
		} else {
			dispatch(
				fetchProductList({
					cityCode: 'DUBAI',
					params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				}),
			);
			dispatch(
				fetchProductList({
					cityCode: 'PARIS',
					params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
				}),
			);
			dispatch(
				fetchProductList({
					cityCode: 'NEW_YORK',
					params: `sort-type=${SORT_TYPE.RECOMMENDED}`,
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

const connectProfilePage = connect(mapStateToProps, mapDispatchToProps);

const ProfilePage = connectProfilePage(ProfilePageElements);

export default withCookies(ProfilePage);
