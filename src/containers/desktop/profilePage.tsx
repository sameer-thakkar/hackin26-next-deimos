import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Router from 'next/router';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import AffiliatesPreferences from 'Components/common/affiliatesPreferences';
import CreditsSection from 'Components/common/creditsSection';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import ResetPassword from 'Components/desktop/resetPassword';
import VerticalProductCards from 'Components/desktop/verticalProductCards';

import { trackPageView } from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';
import { getWhitelistedCategoryIds } from 'Utils/hostUtils';
import {
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentLanguageCode,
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

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MyBookingsScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.MyBookingsScreen),
);

const ProfileContentWrapper = styled.div`
	max-width: 120rem;
	margin: 0 auto;
	.credits-subsection {
		margin-top: 5em;

		.credits-info-desc {
			margin-top: 1.6rem;
		}

		h1,
		h2 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
			text-align: left;
			color: ${colors.GREY_DS.G2};
		}

		h3 {
			font-family: halyard-display;
			font-size: 2.4rem;
			font-weight: 400;
			line-height: 28px;
			letter-spacing: 0.8px;
			text-align: left;
			color: ${colors.GREY_DS.G2};
		}

		h4 {
			font-size: 1.6em;
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)}
			text-align: left;
		}

		.total-credits-note {
			margin-top: 1.2em;
			justify-content: flex-start;
			display: flex;
			align-items: flex-end;

			img {
				width: 2.4em;
				height: 2.4em;
			}

			span {
				${getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR)}
				text-align: left;
			}
		}

		.empty-credits-note {
			margin-top: 1em;

			span {
				${getFontDetailsByLabel(TYPE_LABELS.TABLE_LARGE_HEAVY)}
				text-align: left;
				color: ${colors.PURPS_DARK} !important;
			}
		}

		.horizontal-scroll-wrapper {
			width: 100%;

			.arrow-button-list {
				margin-top: 0;

				.circular-list-inner-wrapper {
					transform: scale(0.92) translateX(-5.5em);
				}
			}
		}

		.product-card-list-wrapper {
			width: 100%;
			margin-top: 2em;
		}
	}

	.buy-credits-section {
		display: flex;
		background: ${colors.SOOTHING_GREEN};
		width: 50vw;
		height: 20em;
		justify-content: space-between;

		.coins-image {
			margin-right: 1.6em;

			img {
				height: 18.6em;
			}
		}

		.content-section {
			display: flex;
			flex-direction: column;
			padding: 2.4em;

			.heading {
				font-size: 2.2em;
				font-family: 'halyard-display, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
				font-weight: 600;
				color: #185332;
				margin-bottom: 0.8em;
				line-height: 1em;
			}

			.sub-text {
				font-size: 1.1em;
				font-family: 'halyard-text, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
				font-weight: normal;
				color: #185332;
				margin-bottom: 1.6em;
				max-width: 65%;
				line-height: 1em;
			}

			.buy-now {
				cursor: pointer;
				text-align: center;
				width: 12em;
				height: 4.8em;
				background: ${colors.OKAY_GREEN};
				padding: 1.6em 0;

				span {
					font-size: 1.6em;
					font-weight: 800;
					color: ${colors.WHITE};
					font-family: 'halyard-display, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
				}
			}
		}
	}
`;

type ProfilePageElementsProps = {
	onMountDispatch?: (...args: any[]) => any;
	user?: any;
	onSignOut?: (...args: any[]) => any;
	onResetAffiliatePassword?: (...args: any[]) => any;
	location?: any;
	currentCityCode?: string;
	onUpdateAffiliateDetails?: (...args: any[]) => any;
	currenciesMap?: any;
	cookies?: any;
	resetPassword?: any;
	params?: any;
	languageCode: string;
};

class ProfilePageElements extends React.Component<ProfilePageElementsProps> {
	componentDidMount() {
		const { onMountDispatch, currentCityCode, cookies, user } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch({ cityCode: currentCityCode, cookies });

		const activeTab = this.getActiveTab();
		const isCreditsPage = activeTab === PROFILE_PAGE_TAB.CREDITS;
		const isBookingsPage = activeTab === PROFILE_PAGE_TAB.BOOKING;

		if (!(isCreditsPage || isBookingsPage)) {
			trackPageView({
				pageType: PAGE_TYPE.ACCOUNT,
				isUserLoggedIn: user ? 'Yes' : 'No',
			});
		}

		if (!cookies?.[COOKIE.IS_SIGNED_IN] && !isCreditsPage) {
			Router.replace('/');
		}
	}

	getActiveTab = () =>
		this.props.params.profileTypePage || PROFILE_PAGE_TAB.BOOKING;

	getMiddleContentSection = () => {
		const {
			// location,
			// currentCityCode,
			user,
			onUpdateAffiliateDetails,
			currenciesMap,
			resetPassword,
			onResetAffiliatePassword,
			languageCode,
		} = this.props;
		const activeTab = this.getActiveTab();
		switch (activeTab) {
			case PROFILE_PAGE_TAB.BOOKING: {
				// @ts-expect-error Type 'string' is not assignable to type 'TLanguageCode'.
				return <MyBookingsScreen language={languageCode} />;
			}
			case PROFILE_PAGE_TAB.CREDITS: {
				return (
					<ProfileContentWrapper>
						<CreditsSection />
					</ProfileContentWrapper>
				);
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
				// @ts-expect-error Type 'string' is not assignable to type 'TLanguageCode'.
				return <MyBookingsScreen language={languageCode} />;
		}
	};

	getRightSection = () => {
		const {
			location: {
				query: { lang },
			},
			// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<P... Remove this comment to see the full error message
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
					// @ts-expect-error TS(2769): No overload matches this call.
					productIds={(
						this.props as any
					).recommendedProductIds?.slice(0, 5)}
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
		// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
		const { helmetFunctions, user } = this.props;
		const activeTab = this.getActiveTab();

		if (!user && activeTab !== PROFILE_PAGE_TAB.CREDITS) {
			return <PageLoader />;
		}

		return (
			<div className='profile-page-desktop-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div className=''>{this.getMiddleContentSection()}</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any) => {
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
		languageCode: getCurrentLanguageCode(state),
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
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
	onSignOut: ({ cookies }: any) => {
		// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
		dispatch(signOut({ cookies }));
	},
	onUpdateAffiliateDetails: (val: any) => {
		dispatch(updateAffiliateDetails(val));
	},
	onResetAffiliatePassword: (data: any) => {
		dispatch(resetAffiliatePassword(data));
	},
});

const connectProfilePage = connect(mapStateToProps, mapDispatchToProps);

const ProfilePage = connectProfilePage(ProfilePageElements);

export default withCookies(ProfilePage);
