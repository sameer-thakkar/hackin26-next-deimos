import React from 'react';
import Router, { withRouter } from 'next/router';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import PropTypes from 'prop-types';
import LSpan from './localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { formatPrice } from 'Utils/gen';
import LH1 from './localizedTags/localizedHeading1';
import LH2 from './localizedTags/localizedHeading2';
import LH3 from './localizedTags/localizedHeading3';
import LH4 from './localizedTags/localizedHeading4';
import LP from './localizedTags/localizedParagraph';
import CityCardList from './cityCardListV2';
import ProductCardList from './productCardList';
import Conditional from './conditional';
import {
	getCitiesMap,
	getDiscoverableCityCodes,
	getProductIdListFromState,
	getUser,
	getUserFetchStatus,
} from 'Utils/stateUtils';
import { COOKIE, SORT_TYPE } from 'Constants/constants';
import { fetchUserDetails } from 'Thunks/user';
import { fetchProductList } from 'Thunks/productList';
import HorizontalCityCardList from 'Components/mobile/horizontalCityCardList';
import PageLoader from './pageLoader';
import PlatformUtils from 'Utils/platformUtils';
import RevampedProductCardGrid from '../mobile/revampedProductCardGrid';
import CoinSVG from '../../assets/svg/Coin';
import styled from 'styled-components';

const isDesktop = PlatformUtils.isDesktop();

/* Styled Components */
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
class CreditsSectionElements extends React.Component {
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
		fetchProducts({
			cityCode: 'DUBAI',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
		});
		fetchProducts({
			cityCode: 'PARIS',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
		});
		fetchProducts({
			cityCode: 'NEW_YORK',
			params: `sort-type=${SORT_TYPE.POPULARITY}`,
			lang,
		});
	};

	retryCount = 0;

	render() {
		const { user, params, citiesMap, cityCodes, bestSellerProductIds } =
			this.props;
		const { hasUpdatedUserInfo, isMobile } = this.state;

		if (!user || !hasUpdatedUserInfo) return <PageLoader />;

		const { lang } = params;
		const {
			walletCredits,
			walletCurrency,
			baseCurrency,
			walletToBaseCurrencyConversionRate,
		} = user;
		const { code } = walletCurrency;
		const { code: baseCurrencyCode } = baseCurrency;
		return (
			<div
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
							{formatPrice(walletCredits, walletCurrency)}
							<CoinSVG />
						</CreditText>
					</div>
					<Conditional
						if={walletCredits > 0 && code !== baseCurrencyCode}
					>
						<div className='total-credits-title'>
							<LH4>
								{`${
									strings.WALLET_PAGE_BUY_CREDITS
										.BASE_CURRENCY
								} ${formatPrice(
									walletCredits *
										walletToBaseCurrencyConversionRate,
									baseCurrency,
								)}`}
							</LH4>
						</div>
					</Conditional>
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
							imageInView={4}
						/>
					) : (
						<CityCardList
							renderImagesInServer={true}
							paramLang={lang}
						/>
					)}
				</div>
				<div className='credits-subsection'>
					<LH3>{strings.PROFILE_PAGE.CREDITS_SECTION.BROWSE}</LH3>
					{isMobile ? (
						<RevampedProductCardGrid
							productIds={bestSellerProductIds}
							showCityName={true}
							horizontal={true}
						/>
					) : (
						<ProductCardList
							productIds={bestSellerProductIds}
							showCityName={true}
							horizontal={true}
							listNameInAnalytics='Headout Picks'
						/>
					)}
				</div>
			</div>
		);
	}
}

CreditsSectionElements.propTypes = {
	user: PropTypes.object,
	isFetchingUserInfo: PropTypes.bool,
	params: PropTypes.object,
	cookies: PropTypes.object,
	location: PropTypes.object,
	citiesMap: PropTypes.object,
	onFetchUser: PropTypes.func,
	fetchProducts: PropTypes.func,
};

const mapStateToProps = (state, ownProps) => ({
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
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(CreditsSectionElements),
	),
);

export default CreditsSection;
