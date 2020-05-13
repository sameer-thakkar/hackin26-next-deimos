import React from 'react';
import Router, { withRouter } from 'next/router';
import Link from 'next/link';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import StringUtils from 'Utils/stringUtils';
import Gen from 'Utils/gen';
import LH1 from 'Components/core/common/localizedTags/localizedHeading1';
import LH2 from 'Components/core/common/localizedTags/localizedHeading2';
import LH3 from 'Components/core/common/localizedTags/localizedHeading3';
import LH4 from 'Components/core/common/localizedTags/localizedHeading4';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import CityCardList from 'Components/common/cityCardListV2';
import ProductCardList from 'Components/common/productCardList';
import RefundSection from 'Components/common/refundSection';
import Conditional from 'Components/core/common/conditional';
import StateUtils from 'Utils/stateUtils';
import {
	COOKIE,
	LOCAL_STORE_CREDIT_REFUND_KEYS,
	PURCHASE_AND_GIFT_CREDITS_GIFS,
	PURCHASE_AND_GIFT_CREDITS_IMAGES,
	QUERY_PARAM,
	RETAIN_CREDITS_QUERY_VALUE,
	SORT_TYPE,
} from 'Constants/constants';
import { fetchUserDetails, requestRefundOptOut } from 'Thunks/user';
import { fetchProductList } from 'Thunks/productList';
import CircularCityList from 'Components/mobile/circularCityList';
import PageLoader from 'Components/core/common/pageLoader';
import PlatformUtils from 'Utils/platformUtils';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import {
	getLocationObjectFromRouter,
	getRetainParameterFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';
import { requestRefund } from 'Thunks/order';
import LogUtils from 'Utils/logUtils';
import LocalStore from 'Utils/localStoreUtils';
import { Image } from '@headout/aer';
import ImageUtils from 'Utils/imageUtils';

const OPT_OUT_MAX_RETRY_COUNT = 1;

class CreditsSectionElements extends React.Component {
	state = {
		isMobile: !PlatformUtils.isDesktop(),
		hasUserOptedOut: false,
		hasUpdatedUserInfo: false,
	};

	componentDidMount() {
		this.handleUserState();
		this.fetchBestsellingProducts();
	}

	onOptOutSuccess = () => {
		this.setState({ hasUserOptedOut: true }, this.fetchUser);
		LocalStore.write(
			LOCAL_STORE_CREDIT_REFUND_KEYS.REFUND_OPT_OUT_FLAG,
			true,
		);
	};

	fetchUser = () => {
		const { cookies, onFetchUser } = this.props;
		onFetchUser({
			cookies,
			onSuccess: () => this.setState({ hasUpdatedUserInfo: true }),
		});
	};

	handleOptOutFailure = err => {
		const { optOut } = this.props;
		this.retryCount++;
		if (this.retryCount <= OPT_OUT_MAX_RETRY_COUNT) {
			optOut(this.onOptOutSuccess, this.handleOptOutFailure);
		} else {
			this.fetchUser();
		}
		LogUtils.error(err);
	};

	handleUserFlow = () => {
		const { optOut, cookies, user, isFetchingUserInfo } = this.props;
		const isUserSignedIn = cookies.get(COOKIE.IS_SIGNED_IN);
		if (!isUserSignedIn) Router.replace('/');

		const { hasUserOptedOut } = this.state;
		if (!hasUserOptedOut && this.shouldOptOutOfRefund()) {
			optOut(this.onOptOutSuccess, this.handleOptOutFailure);
		} else {
			this.setState({ hasUpdatedUserInfo: true });
			if (!user || !isFetchingUserInfo) {
				this.fetchUser();
			}
		}
	};

	handleUserState = () =>
		this.setState(
			{
				hasUserOptedOut:
					LocalStore.read(
						LOCAL_STORE_CREDIT_REFUND_KEYS.REFUND_OPT_OUT_FLAG,
					) || false,
			},
			this.handleUserFlow,
		);

	shouldOptOutOfRefund = () => {
		const {
			location: { query, pathname, asPath },
		} = this.props;
		const locationObj = getLocationObjectFromRouter(
			query,
			pathname,
			asPath,
		);
		const retainParameter = getRetainParameterFromUrl(locationObj);

		if (retainParameter)
			removePageQuery(pathname, asPath, query, QUERY_PARAM.RETAIN);

		return retainParameter === RETAIN_CREDITS_QUERY_VALUE;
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
		const {
			user,
			params,
			citiesMap,
			cityCodes,
			onRequestRefund,
			bestSellerProductIds,
		} = this.props;
		const { hasUpdatedUserInfo, isMobile, hasUserOptedOut } = this.state;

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
			<div className='credits-section'>
				<Conditional if={isMobile}>
					<div className='credits-subsection'>
						<LH1>
							{
								strings.PROFILE_PAGE.CREDITS_SECTION
									.EMPTY_CREDITS.TITLE
							}
						</LH1>
					</div>
				</Conditional>
				<div className='credits-subsection'>
					<div className='credits-value'>
						<span>
							{Gen.formatPrice(walletCredits, walletCurrency)}
						</span>
					</div>
					<Conditional
						if={walletCredits > 0 && code !== baseCurrencyCode}
					>
						<div className='total-credits-title'>
							<LH4>
								{`${
									strings.WALLET_PAGE_BUY_CREDITS
										.BASE_CURRENCY
								} ${Gen.formatPrice(
									walletCredits *
										walletToBaseCurrencyConversionRate,
									baseCurrency,
								)}`}
							</LH4>
						</div>
					</Conditional>
					{walletCredits > 0 ? (
						<div className='total-credits-note'>
							<Image
								src={ImageUtils.getImgixUrl({
									url: PURCHASE_AND_GIFT_CREDITS_GIFS.HEART,
								})}
							/>
							<LSpan>
								{strings.WALLET_PAGE_BUY_CREDITS.VALIDITY}
							</LSpan>
						</div>
					) : (
						<div className='empty-credits-note'>
							<LSpan>
								{
									strings.PROFILE_PAGE.CREDITS_SECTION
										.EMPTY_CREDITS.NOTE
								}
							</LSpan>
						</div>
					)}
				</div>
				<Conditional if={walletCredits === 0}>
					<div className='credits-subsection no-padding'>
						<div className='buy-credits-section'>
							<div className='content-section'>
								<LH1 className='heading'>
									{strings.WALLET_PAGE_BUY_CREDITS.HEADING}
								</LH1>
								<LH4 className='sub-text'>
									{strings.WALLET_PAGE_BUY_CREDITS.SUB_TEXT}
								</LH4>
								<Link
									href={`${
										lang ? '/[lang]' : ''
									}/buy-gift-credits`}
									as={`${
										lang ? `/${lang}` : ''
									}/buy-gift-credits`}
								>
									<div className='buy-now'>
										<LSpan>
											{
												strings.WALLET_PAGE_BUY_CREDITS
													.CTA_TEXT
											}
										</LSpan>
									</div>
								</Link>
							</div>
							<div className='coins-image'>
								<Image
									src={ImageUtils.getImgixUrl({
										url:
											PURCHASE_AND_GIFT_CREDITS_IMAGES.HEADOUT_COINS,
									})}
								/>
							</div>
						</div>
					</div>
				</Conditional>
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
				{hasUserOptedOut ? (
					<div className='credits-subsection opt-out-section'>
						<div className='opt-out-content'>
							<span role='img' aria-label='halo'>
								😇
							</span>{' '}
							<LSpan>
								{strings.PROFILE_PAGE.CREDITS_SECTION.OPT_OUT}
							</LSpan>
						</div>
					</div>
				) : (
					<Conditional if={walletCredits > 0}>
						<div className='credits-subsection'>
							<RefundSection requestRefund={onRequestRefund} />
						</div>
					</Conditional>
				)}

				<div className='credits-subsection'>
					<LH3>{strings.PROFILE_PAGE.CREDITS_SECTION.EXPLORE}</LH3>
					{isMobile ? (
						<CircularCityList
							paramLang={lang}
							cityCodes={cityCodes}
							citiesMap={citiesMap}
							imageInView={4}
						/>
					) : (
						<CityCardList renderImagesInServer={true} />
					)}
				</div>
				<div className='credits-subsection'>
					<LH3>{strings.PROFILE_PAGE.CREDITS_SECTION.BROWSE}</LH3>
					{isMobile ? (
						<ProductCardGrid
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
	params: PropTypes.object.isRequired,
	cookies: PropTypes.object.isRequired,
	location: PropTypes.object.isRequired,
	bestSellerProductIds: PropTypes.instanceOf(List).isRequired,
	citiesMap: PropTypes.object.isRequired,
	cityCodes: PropTypes.instanceOf(List).isRequired,
	onRequestRefund: PropTypes.func.isRequired,
	optOut: PropTypes.func.isRequired,
	onFetchUser: PropTypes.func.isRequired,
	fetchProducts: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	params: ownProps.router.query,
	location: ownProps.router,
	user: StateUtils.getUser(state),
	isFetchingUserInfo: StateUtils.getUserFetchStatus(state),
	citiesMap: StateUtils.getCitiesMap(state),
	cityCodes: StateUtils.getDiscoverableCityCodes(state),
	bestSellerProductIds: StateUtils.getProductIdListFromState(
		state,
		SORT_TYPE.POPULARITY,
	),
});

const mapDispatchToProps = {
	onFetchUser: fetchUserDetails,
	onRequestRefund: requestRefund,
	optOut: requestRefundOptOut,
	fetchProducts: fetchProductList,
};

const CreditsSection = withRouter(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(CreditsSectionElements),
	),
);

export default CreditsSection;
