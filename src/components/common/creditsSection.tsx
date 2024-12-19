import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';

import { trackPageView } from 'Utils/analytics';
import { convertibleFormatPrice, createSanitisedIdentifer } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCitiesMap,
	getDiscoverableCityCodes,
	getProductIdListFromState,
	getUser,
	getUserFetchStatus,
} from 'Utils/stateUtils';

import { fetchProductList } from 'Thunks/productList';
import { fetchUserDetails } from 'Thunks/user';

import { COOKIE, PAGE_TYPE, SORT_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import CoinSVG from '../../assets/svg/Coin';
import RevampedProductCardGrid from '../mobile/revampedProductCardGrid';

import LH1 from './localizedTags/localizedHeading1';
import LH2 from './localizedTags/localizedHeading2';
import LH3 from './localizedTags/localizedHeading3';
import LP from './localizedTags/localizedParagraph';
import LSpan from './localizedTags/localizedSpan';
import { BrandLoader } from './brandLoader';
import CityCardList from './cityCardListV2';
import Conditional from './conditional';
import { NonLoggedInContent } from './nonLoggedInCreditsContent';
import ProductCardList from './productCardList';

const isDesktop = PlatformUtils.isDesktop();

/* Styled Components */
const StyledCreditsSection = styled.div`
	@media (max-width: 768px) {
		.credits-subsection {
			margin-top: 3.125rem;
			padding: 0 0.9375rem;
		}

		.credits-subsection .empty-credits-note {
			margin-top: 0.625rem;
		}

		.credits-subsection .empty-credits-note span {
			color: #60c !important;
			font-family: halyard-text;
			font-size: 0.875rem;
			font-weight: 500;
			letter-spacing: 0;
			line-height: 16px;
			text-align: left;
		}

		.credits-subsection h1,
		.credits-subsection h2 {
			color: #444;
			font-family: halyard-display;
			font-weight: 500;
			letter-spacing: 0.8px;
			line-height: 28px;
			text-align: left;
		}
		.credits-subsection h2 {
			font-size: 1.3125rem;
		}

		.credits-subsection .credits-info-desc {
			margin-top: 1rem;
		}

		.credits-subsection p {
			font-family: halyard-text;
			font-size: 0.875rem;
			font-weight: 300;
			letter-spacing: 0;
			line-height: 20px;
			text-align: left;
		}

		.credits-subsection h3 {
			color: #444;
			font-family: halyard-display;
			font-size: 1.125rem;
			font-weight: 400;
			letter-spacing: 0.6px;
			line-height: 24px;
			text-align: left;
		}

		.credits-subsection .circular-categories-container {
			margin-top: 1.25rem;
		}

		.credits-subsection .credits-circular-categories-spacing {
			padding: 0;
		}

		.credits-mobile-nav-spacing {
			margin-bottom: 3.75rem;
		}

		.credits-subsection .product-list-wrapper {
			margin-top: 1.25rem;
		}

		.product-grid-wrapper {
			padding-left: 0;
		}
	}
`;

const CreditText = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-family: halyard-display;
	font-size: ${isDesktop ? '4.5rem' : '3rem'};
	font-weight: 500;
	color: #8000ff;
	line-height: ${isDesktop ? '99px' : '54px'};
	letter-spacing: 0.6px;
`;

const BEST_SELLING_PRODUCT_CITY_CODES = ['DUBAI', 'PARIS', 'NEW_YORK'];

type CreditsSectionElementsProps = {
	user?: any;
	isFetchingUserInfo?: boolean;
	params?: any;
	cookies?: any;
	location?: any;
	citiesMap?: any;
	cityCodes?: any;
	bestSellerProductIds?: any;
	onFetchUser: (...args: any[]) => void;
	fetchProducts: (...args: any[]) => void;
};

type CreditsSectionElementsState = {
	isMobile: boolean;
	hasUpdatedUserInfo: boolean;
	isLoading: boolean;
};

class CreditsSectionElements extends React.Component<
	CreditsSectionElementsProps,
	CreditsSectionElementsState
> {
	state = {
		isMobile: !PlatformUtils.isDesktop(),
		hasUpdatedUserInfo: false,
		isLoading: true,
	};

	componentDidMount() {
		window.scrollTo(0, 0);
		this.handleUserFlow();
		this.fetchBestsellingProducts();
		this.trackAccountPageViewed();
	}

	trackAccountPageViewed() {
		const { isFetchingUserInfo, user } = this.props;
		trackPageView({
			pageType: PAGE_TYPE.ACCOUNT,
			isUserLoggedIn: user && !isFetchingUserInfo ? 'Yes' : 'No',
		});
	}

	fetchUser = () => {
		const { cookies, onFetchUser = () => {} } = this.props;

		onFetchUser({
			cookies,
			onSuccess: () =>
				this.setState({ hasUpdatedUserInfo: true, isLoading: false }),
			onRequestFinish: () => this.setState({ isLoading: false }),
		});
	};

	handleUserFlow = () => {
		const { cookies, user, isFetchingUserInfo } = this.props;
		const isUserSignedIn = cookies?.[COOKIE.IS_SIGNED_IN];

		if (!isUserSignedIn) {
			this.setState({ isLoading: false });
		} else if (!user && !isFetchingUserInfo) {
			this.fetchUser();
		} else {
			this.setState({ hasUpdatedUserInfo: true, isLoading: false });
		}
	};

	fetchBestsellingProducts = () => {
		const {
			fetchProducts,
			params: { lang },
		} = this.props;

		BEST_SELLING_PRODUCT_CITY_CODES.forEach(cityCode => {
			fetchProducts({
				cityCode,
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang,
			});
		});
	};

	render() {
		const {
			user,
			params,
			citiesMap,
			cityCodes,
			bestSellerProductIds,
			isFetchingUserInfo,
		} = this.props;
		const { isMobile, isLoading } = this.state;

		if (user) {
			const { lang } = params;
			const { walletCredits } = user;

			return (
				<StyledCreditsSection className='credits-section'>
					<Conditional if={!isMobile}>
						<div
							style={{ marginTop: '23px' }}
							className='credits-subsection'
						>
							<LH1>
								{
									strings.PROFILE_PAGE.CREDITS_SECTION
										.EMPTY_CREDITS.TITLE
								}
							</LH1>
						</div>
					</Conditional>
					<div
						style={{
							marginTop: `${isMobile ? '3.125em' : '16px'}`,
						}}
						className='credits-subsection'
					>
						<div
							style={{
								backgroundColor: '#F8F6FF',
								borderRadius: 16,
								padding: '0px 24px',
							}}
							className='credits-value'
						>
							<CreditText>
								{convertibleFormatPrice(user)}
								<CoinSVG />
							</CreditText>
						</div>
						{walletCredits > 0 ? (
							<div className='total-credits-note'>
								<LSpan style={{ color: '#444444' }}>
									{
										strings.PROFILE_PAGE.CREDITS_SECTION
											.INFO.MESSAGE
									}
								</LSpan>
							</div>
						) : (
							<div className='empty-credits-note'>
								<LSpan style={{ color: '#6600CC' }}>
									{
										strings.PROFILE_PAGE.CREDITS_SECTION
											.EMPTY_CREDITS.MESSAGE
									}
								</LSpan>
							</div>
						)}
					</div>

					<div className='credits-subsection'>
						<div className='credits-info-title'>
							<LH2>
								{
									strings.PROFILE_PAGE.CREDITS_SECTION.INFO
										.TITLE
								}
							</LH2>
						</div>
						<div className='credits-info-desc'>
							<LP>
								{strings.PROFILE_PAGE.CREDITS_SECTION.INFO.DESC}
							</LP>
						</div>
					</div>

					<div className='credits-subsection'>
						<LH3>
							{strings.PROFILE_PAGE.CREDITS_SECTION.EXPLORE}
						</LH3>
						{isMobile ? (
							<HorizontalCityCardList
								paramLang={lang}
								cityCodes={cityCodes}
								citiesMap={citiesMap}
								imagesInView={4}
								isCreditsPage={true}
							/>
						) : (
							<CityCardList
								renderImagesInServer={true}
								paramLang={lang}
							/>
						)}
					</div>
					<div className='credits-subsection credits-mobile-nav-spacing'>
						<LH3>{strings.PROFILE_PAGE.CREDITS_SECTION.BROWSE}</LH3>
						{isMobile ? (
							<RevampedProductCardGrid
								productIds={bestSellerProductIds}
								showCityName={true}
								horizontal={true}
								parentIdentifier={createSanitisedIdentifer(
									'credits-subsection',
								)}
							/>
						) : (
							<ProductCardList
								productIds={bestSellerProductIds}
								showCityName={true}
								parentIdentifier={createSanitisedIdentifer(
									'credits-subsection',
								)}
								arrowIconTopPosition='25%'
							/>
						)}
					</div>
				</StyledCreditsSection>
			);
		}

		if (isFetchingUserInfo || isLoading) {
			return <BrandLoader isLoading />;
		} else {
			return (
				<NonLoggedInContent
					isDesktop={!isMobile}
					queryParams={params}
				/>
			);
		}
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	params: ownProps.router.query,
	location: ownProps.router,
	user: getUser(state),
	isFetchingUserInfo: getUserFetchStatus(state),
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	bestSellerProductIds: getProductIdListFromState(
		state,
		SORT_TYPE.POPULARITY,
	),
});

const mapDispatchToProps = {
	onFetchUser: fetchUserDetails,
	fetchProducts: fetchProductList,
};

const CreditsSection = withRouter(
	// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(CreditsSectionElements),
	),
);

export default CreditsSection;
