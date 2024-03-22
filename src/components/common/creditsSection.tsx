import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';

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

import { COOKIE, SORT_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import CoinSVG from '../../assets/svg/Coin';
import RevampedProductCardGrid from '../mobile/revampedProductCardGrid';

import LH1 from './localizedTags/localizedHeading1';
import LH2 from './localizedTags/localizedHeading2';
import LH3 from './localizedTags/localizedHeading3';
import LP from './localizedTags/localizedParagraph';
import LSpan from './localizedTags/localizedSpan';
import CityCardList from './cityCardListV2';
import Conditional from './conditional';
import PageLoader from './pageLoader';
import ProductCardList from './productCardList';

const isDesktop = PlatformUtils.isDesktop();

/* Styled Components */
const StyledCreditsSection = styled.div`
	@media (max-width: 768px) {
		.credits-subsection {
			margin-top: 5em;
			padding: 0 1.5em;
		}

		.credits-subsection .empty-credits-note {
			margin-top: 1em;
		}

		.credits-subsection .empty-credits-note span {
			color: #60c !important;
			font-family: halyard-text;
			font-size: 1.4rem;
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
			font-size: 2.1rem;
		}

		.credits-subsection .credits-info-desc {
			margin-top: 1.6rem;
		}

		.credits-subsection p {
			font-family: halyard-text;
			font-size: 1.4rem;
			font-weight: 300;
			letter-spacing: 0;
			line-height: 20px;
			text-align: left;
		}

		.credits-subsection h3 {
			color: #444;
			font-family: halyard-display;
			font-size: 1.8rem;
			font-weight: 400;
			letter-spacing: 0.6px;
			line-height: 24px;
			text-align: left;
		}

		.credits-subsection .circular-categories-container {
			margin-top: 2em;
		}

		.credits-subsection .credits-circular-categories-spacing {
			padding: 0;
		}

		.credits-mobile-nav-spacing {
			margin-bottom: 6rem;
		}

		.credits-subsection .product-list-wrapper {
			margin-top: 2em;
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
	font-size: ${isDesktop ? '7.2rem' : '4.8rem'};
	font-weight: 500;
	color: #8000ff;
	line-height: ${isDesktop ? '99px' : '54px'};
	letter-spacing: 0.6px;
`;

type CreditsSectionElementsProps = {
	user?: any;
	isFetchingUserInfo?: boolean;
	params?: any;
	cookies?: any;
	location?: any;
	citiesMap?: any;
	onFetchUser?: (...args: any[]) => any;
	fetchProducts?: (...args: any[]) => any;
};

type CreditsSectionElementsState = any;
class CreditsSectionElements extends React.Component<
	CreditsSectionElementsProps,
	CreditsSectionElementsState
> {
	state = {
		isMobile: !PlatformUtils.isDesktop(),
		hasUpdatedUserInfo: false,
	};

	componentDidMount() {
		window.scrollTo(0, 0);
		this.handleUserFlow();
		this.fetchBestsellingProducts();
	}

	fetchUser = () => {
		const { cookies, onFetchUser } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onFetchUser({
			cookies,
			onSuccess: () => this.setState({ hasUpdatedUserInfo: true }),
		});
	};

	handleUserFlow = () => {
		const { cookies, user, isFetchingUserInfo } = this.props;
		const isUserSignedIn = cookies?.[COOKIE.IS_SIGNED_IN];
		if (!isUserSignedIn) {
			Router.replace('/');
		} else if (!user && !isFetchingUserInfo) {
			this.fetchUser();
		} else {
			this.setState({ hasUpdatedUserInfo: true });
		}
	};

	fetchBestsellingProducts = () => {
		const {
			fetchProducts,
			params: { lang },
		} = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		fetchProducts({
			cityCode: 'DUBAI',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		fetchProducts({
			cityCode: 'PARIS',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		fetchProducts({
			cityCode: 'NEW_YORK',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
		});
	};

	retryCount = 0;

	render() {
		// @ts-expect-error TS(2339): Property 'cityCodes' does not exist on type 'Reado... Remove this comment to see the full error message
		const { user, params, citiesMap, cityCodes, bestSellerProductIds } =
			this.props;
		const { hasUpdatedUserInfo, isMobile } = this.state;

		if (!user || !hasUpdatedUserInfo) return <PageLoader />;

		const { lang } = params;
		const { walletCredits } = user;

		return (
			<StyledCreditsSection
				style={{ padding: `${isMobile ? '0' : '0 36px'}` }}
				className='credits-section'
			>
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
					style={{ marginTop: `${isMobile ? '5em' : '16px'}` }}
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
									strings.PROFILE_PAGE.CREDITS_SECTION.INFO
										.MESSAGE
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
							{strings.PROFILE_PAGE.CREDITS_SECTION.INFO.TITLE}
						</LH2>
					</div>
					<div className='credits-info-desc'>
						<LP>
							{strings.PROFILE_PAGE.CREDITS_SECTION.INFO.DESC}
						</LP>
					</div>
				</div>

				<div className='credits-subsection'>
					<LH3>{strings.PROFILE_PAGE.CREDITS_SECTION.EXPLORE}</LH3>
					{isMobile ? (
						<HorizontalCityCardList
							paramLang={lang}
							cityCodes={cityCodes}
							citiesMap={citiesMap}
							// @ts-expect-error TS(2322): Type '{ paramLang: any; cityCodes: any; citiesMap:... Remove this comment to see the full error message
							imageInView={4}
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
