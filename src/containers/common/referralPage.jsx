import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router from 'next/router';
import { notFound } from 'Server/errors';
import { QUERY_PARAM, REFERRAL_LOGIN, SORT_TYPE } from 'Constants/constants';
import { fetchProductList } from 'Thunks/productList';
import { fetchUserDetails } from 'Thunks/user';
import { fetchCities } from 'Thunks/city';
import {
	fetchReferralInformation,
	getReferralUsageInformation,
	resetReferralUsageInformation,
} from 'Thunks/referral';
import {
	getCitiesMap,
	getProductIdListFromState,
	getUser,
} from 'Utils/stateUtils';
import {
	getApiBaseUrl,
	getCreditCashbackFlagFromUrl,
	getLocationObjectFromRouter,
	removePageQuery,
} from 'Utils/urlUtils';
import { write } from 'Utils/localStorageUtils';
import { getFirstName } from 'Utils/stringUtils';
import { getImgixCompressedImageUrl } from 'Utils/imageUtils';

class ReferralPageElements extends React.PureComponent {
	static propTypes = {
		token: PropTypes.string,
		onMountDispatch: PropTypes.func,
		getReferralInformation: PropTypes.func,
		onGetReferralUsageInformation: PropTypes.func,
		referralStore: PropTypes.object,
		onResetReferralUsageInformation: PropTypes.func,
		updateUserDetails: PropTypes.func,
		cityStore: PropTypes.object,
		citiesMap: PropTypes.object,
		user: PropTypes.object,
		cookies: PropTypes.object,
	};

	state = {
		appDownloadLink: '',
		cashbackCredited: false,
	};

	componentDidMount() {
		const {
			getReferralInformation,
			token,
			onMountDispatch,
			cookies,
		} = this.props;
		getReferralInformation(token);
		onMountDispatch({ cookies });
		this.setState({
			appDownloadLink: `${getApiBaseUrl()}/invite/${token}`,
		});
	}

	componentDidUpdate() {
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
		onGetReferralUsageInformation(token)
			.then(data => {
				const success = data?.success;
				const obj = {
					success,
					name: '', // Disabling name like in old flow
				};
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
				updateUserDetails({ cookies });
				Router.push('/');
				onResetReferralUsageInformation();
			})
			.catch(err => {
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
		const referrer = referralStore?.byToken?.[token];
		const currency =
			cityStore?.currencyByCode?.currencyByCode?.[referrer?.currencyCode];
		const firstName = getFirstName(referrer?.name);
		const referrerImage = referrer?.imageUrl;
		const credit = currency?.localSymbol + referrer?.signupReferralCredits;
		const inviteCredit =
			currency?.localSymbol + referrer?.bookingReferralCredits;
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

const mapStateToProps = (state, ownProps) => {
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

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cookies }) {
		dispatch(fetchCities());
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
	getReferralInformation(token) {
		dispatch(fetchReferralInformation({ token }));
	},
	onGetReferralUsageInformation(token) {
		return dispatch(getReferralUsageInformation(token));
	},
	onResetReferralUsageInformation() {
		dispatch(resetReferralUsageInformation());
	},
	updateUserDetails({ cookies }) {
		dispatch(fetchUserDetails({ cookies }));
	},
});

const getTitle = () => 'Headout - Your City On-Demand';

const getCanonicalUrl = ({ params }) => `/invite/${params.token}`;

const isNoIndex = () => true;

const serverFunctions = {
	getTitle,
	getCanonicalUrl,
	isNoIndex,
};

const connectReferralPage = connect(mapStateToProps, mapDispatchToProps);

export default ReferralPageElements;

export { serverFunctions, connectReferralPage };
