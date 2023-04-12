import React from 'react';
import { connect } from 'react-redux';
import Router from 'next/router';

import { notFound } from 'Server/errors';

import { getImgixCompressedImageUrl } from 'Utils/imageUtils';
import { write } from 'Utils/localStorageUtils';
import {
	getCitiesMap,
	getProductIdListFromState,
	getUser,
} from 'Utils/stateUtils';
import { getFirstName } from 'Utils/stringUtils';
import {
	getApiBaseUrl,
	getCreditCashbackFlagFromUrl,
	getLocationObjectFromRouter,
	removePageQuery,
} from 'Utils/urlUtils';

import { fetchCities } from 'Thunks/city';
import { fetchProductList } from 'Thunks/productList';
import {
	fetchReferralInformation,
	getReferralUsageInformation,
	resetReferralUsageInformation,
} from 'Thunks/referral';
import { fetchUserDetails } from 'Thunks/user';

import { QUERY_PARAM, REFERRAL_LOGIN, SORT_TYPE } from 'Constants/constants';

type ReferralPageElementsProps = {
	token?: string;
	onMountDispatch?: (...args: any[]) => any;
	getReferralInformation?: (...args: any[]) => any;
	onGetReferralUsageInformation?: (...args: any[]) => any;
	referralStore?: any;
	onResetReferralUsageInformation?: (...args: any[]) => any;
	updateUserDetails?: (...args: any[]) => any;
	cityStore?: any;
	citiesMap?: any;
	user?: any;
	cookies?: any;
};

type ReferralPageElementsState = any;

class ReferralPageElements extends React.PureComponent<
	ReferralPageElementsProps,
	ReferralPageElementsState
> {
	state = {
		appDownloadLink: '',
		cashbackCredited: false,
	};

	componentDidMount() {
		const { getReferralInformation, token, onMountDispatch, cookies } =
			this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		getReferralInformation(token);
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch({ cookies });
		this.setState({
			appDownloadLink: `${getApiBaseUrl()}/invite/${token}`,
		});
	}

	componentDidUpdate() {
		// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
		const { user, location } = this.props;
		const { cashbackCredited } = this.state;
		const shouldCreditCashback = getCreditCashbackFlagFromUrl(location);
		if (user && shouldCreditCashback && !cashbackCredited) {
			this.setState({ cashbackCredited: true }, this.onSuccessLogin);
			removePageQuery(QUERY_PARAM.CREDIT_CASHBACK);
		}
	}

	onSuccessLogin = () => {
		const {
			onGetReferralUsageInformation,
			cookies,
			token,
			referralStore,
			updateUserDetails,
			onResetReferralUsageInformation,
		} = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onGetReferralUsageInformation(token)
			.then((data: any) => {
				const success = data?.success;
				const obj = {
					success,
					name: '', // Disabling name like in old flow
				};
				// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
				const referrer = referralStore?.byToken?.[token];
				const { signupReferralCredits, localSymbol } = referrer;
				if (success) {
					write(REFERRAL_LOGIN, {
						...obj,
						credit: signupReferralCredits,
						localSymbol,
					});
				} else {
					write(REFERRAL_LOGIN, {
						...obj,
						offerMoney: signupReferralCredits,
						getMoney: referrer?.bookingReferralCredits,
						localSymbol,
					});
				}
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				updateUserDetails({ cookies });
				Router.push('/');
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onResetReferralUsageInformation();
			})
			.catch((err: any) => {
				if (err?.response?.status === 500)
					return Promise.reject(
						notFound('Referral usage information not found'),
					);
				return Promise.reject(err);
			});
	};

	getRenderVariables = () => {
		const { cityStore, token, referralStore } = this.props;
		const { appDownloadLink } = this.state;
		// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
		const referrer = referralStore?.byToken?.[token];
		const currency =
			cityStore?.currencyByCode?.currencyByCode?.[referrer?.currencyCode];
		const firstName = getFirstName(referrer?.name);
		const referrerImage = referrer?.imageUrl;
		const credit = currency?.localSymbol + referrer?.signupReferralCredits;
		const inviteCredit =
			currency?.localSymbol + referrer?.bookingReferralCredits;
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		const isCashback = token.toLowerCase().indexOf('cashback') !== -1;
		const primaryBannerImgUrl = getImgixCompressedImageUrl(
			'https://cdn-s3-open.headout.com/referral/bg1-min.jpg',
		);
		const secondaryBannerImgUrl = getImgixCompressedImageUrl(
			'https://cdn-s3-open.headout.com/referral/bg3.png',
		);
		return {
			firstName,
			referrerImage,
			credit,
			inviteCredit,
			primaryBannerImgUrl,
			secondaryBannerImgUrl,
			appDownloadLink,
			isCashback,
		};
	};

	trackClick = () => {};
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { query: params, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(params, pathname, asPath);
	const citiesMap = getCitiesMap(state);
	const productIds = getProductIdListFromState(state, SORT_TYPE.POPULARITY);
	return {
		cityStore: state?.cityStore,
		citiesMap,
		user: getUser(state),
		productIds,
		referralStore: state?.referralStore,
		token: ownProps.params.token,
		location,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cookies' implicitly has an 'any' ... Remove this comment to see the full error message
	onMountDispatch({ cookies }) {
		dispatch(fetchCities());
		// @ts-expect-error TS(2345): Argument of type '{ cookies: any; }' is not assign... Remove this comment to see the full error message
		dispatch(fetchUserDetails({ cookies }));
		dispatch(
			fetchProductList({
				cityCode: 'DUBAI',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'PARIS',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode: 'NEW_YORK',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: ownProps.params.lang,
			}),
		);
	},
	getReferralInformation(token: any) {
		dispatch(fetchReferralInformation({ token }));
	},
	onGetReferralUsageInformation(token: any) {
		return dispatch(getReferralUsageInformation(token));
	},
	onResetReferralUsageInformation() {
		dispatch(resetReferralUsageInformation());
	},
	// @ts-expect-error TS(7031): Binding element 'cookies' implicitly has an 'any' ... Remove this comment to see the full error message
	updateUserDetails({ cookies }) {
		// @ts-expect-error TS(2345): Argument of type '{ cookies: any; }' is not assign... Remove this comment to see the full error message
		dispatch(fetchUserDetails({ cookies }));
	},
});

const getTitle = () => 'Headout - Your City On-Demand';

const getCanonicalUrl = ({ params }: any) => `/invite/${params.token}`;

const isNoIndex = () => true;

const serverFunctions = {
	getTitle,
	getCanonicalUrl,
	isNoIndex,
};

const connectReferralPage = connect(mapStateToProps, mapDispatchToProps);

export default ReferralPageElements;

export { connectReferralPage, serverFunctions };
