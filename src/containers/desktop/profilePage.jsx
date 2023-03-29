import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Router from 'next/router';
import PropTypes from 'prop-types';

import withCookies from 'HOC/withCookies';

import AffiliatesPreferences from 'Components/common/affiliatesPreferences';
import CreditsSection from 'Components/common/creditsSection';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import ResetPassword from 'Components/desktop/resetPassword';
import VerticalProductCards from 'Components/desktop/verticalProductCards';
import WishlistModal from 'Components/desktop/wishlistModal';

import { DefaultUserImageSvg } from 'Assets/svg/profilePage';

import { trackPageView } from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import { getWhitelistedCategoryIds } from 'Utils/hostUtils';
import { getLargerFacebookImage } from 'Utils/imageUtils';
import {
	getCurrenciesMap,
	getCurrentCityCode,
	getHost,
	getProductIdListFromState,
	getResetPassword,
	getUser,
} from 'Utils/stateUtils';
import { getWebPathString } from 'Utils/urlUtils';

import { fetchCurrencies } from 'Thunks/currency';
import { fetchProductList } from 'Thunks/productList';
import {
	fetchUserDetails,
	resetAffiliatePassword,
	signOut,
	updateAffiliateDetails,
} from 'Thunks/user';
import { changePage } from 'Actions/page';

import {
	CITIES,
	COOKIE,
	PAGE_TYPE,
	PROFILE_PAGE_TAB,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const MyBookingsScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.MyBookingsScreen),
);

class ProfilePageElements extends React.Component {
	static propTypes = {
		onMountDispatch: PropTypes.func,
		user: PropTypes.object,
		onSignOut: PropTypes.func,
		onResetAffiliatePassword: PropTypes.func,
		location: PropTypes.object,
		currentCityCode: PropTypes.string,
		onUpdateAffiliateDetails: PropTypes.func,
		currenciesMap: PropTypes.object,
		cookies: PropTypes.object,
		resetPassword: PropTypes.object,
		params: PropTypes.object,
	};

	componentDidMount() {
		const { onMountDispatch, currentCityCode, cookies } = this.props;
		onMountDispatch({ cityCode: currentCityCode, cookies });
		if (cookies?.[COOKIE.IS_SIGNED_IN]) {
			trackPageView({
				pageType: PAGE_TYPE.ACCOUNT,
			});
		} else {
			Router.replace('/');
		}
	}

	getActiveTab = () =>
		this.props.params.profileTypePage || PROFILE_PAGE_TAB.BOOKING;

	getUserImage = () => {
		const { name, imageUrl } = this.props.user;
		return (
			<div className='user-image'>
				{imageUrl ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						alt={name}
						src={getLargerFacebookImage('320', '320', imageUrl)}
					/>
				) : (
					<DefaultUserImageSvg />
				)}
			</div>
		);
	};

	getMiddleContentSection = () => {
		const {
			// location,
			// currentCityCode,
			user,
			onUpdateAffiliateDetails,
			currenciesMap,
			resetPassword,
			onResetAffiliatePassword,
		} = this.props;
		const activeTab = this.getActiveTab();
		switch (activeTab) {
			case PROFILE_PAGE_TAB.BOOKING: {
				return <MyBookingsScreen />;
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
				return <MyBookingsScreen />;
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
					productIds={this.props.recommendedProductIds?.slice(0, 5)}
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
		const { helmetFunctions, user } = this.props;
		if (!user) return <PageLoader />;
		return (
			<div className='profile-page-desktop-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div className='profile-content-wrapper'>
					<div>
						<div className=''>{this.getMiddleContentSection()}</div>
					</div>
				</div>
				<WishlistModal />
			</div>
		);
	}
}

const mapStateToProps = state => {
	const currentCityCode = getCurrentCityCode(state);
	let recommendedProductIds = [];
	if (currentCityCode) {
		recommendedProductIds =
			state?.productList?.[currentCityCode]?.[
				`sort-type=${SORT_TYPE.RECOMMENDED}`
			]?.productIdList || [];
	} else {
		recommendedProductIds = getProductIdListFromState(state, 'RECOMMENDED');
	}
	const currenciesMap = getCurrenciesMap(state) || {};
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
