import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router from 'next/router';
import { List } from 'immutable';
import { notFound } from 'Server/errors';
import { QUERY_PARAM, REFERRAL_LOGIN, SORT_TYPE } from 'Constants/constants';
import { fetchProductList } from 'Thunks/productList';
import { fetchUserDetails } from 'Thunks/user';
import { fetchCities } from 'Thunks/city';
import { fetchSuperCategoriesAll } from 'Thunks/category';
import {
	fetchReferralInformation,
	getReferralUsageInformation,
	resetReferralUsageInformation,
} from 'Thunks/referral';
import {
	getAllCategoryIds,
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
import { write } from 'Utils/localStoreUtils';
import { getFirstName } from 'Utils/stringUtils';
import { getImgixCompressedImageUrl } from 'Utils/imageUtils';

class ReferralPageElements extends React.PureComponent {
	static propTypes = {
		token: PropTypes.string.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		getReferralInformation: PropTypes.func.isRequired,
		onGetReferralUsageInformation: PropTypes.func.isRequired,
		referralStore: PropTypes.object.isRequired,
		onResetReferralUsageInformation: PropTypes.func,
		updateUserDetails: PropTypes.func,
		cityStore: PropTypes.object,
		citiesMap: PropTypes.object,
		productIds: PropTypes.instanceOf(List).isRequired,
		topCategories: PropTypes.instanceOf(List).isRequired,
		userStore: PropTypes.object,
		cookies: PropTypes.object.isRequired,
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
				const success = data.success;
				const obj = {
					success,
					name: '', // Disabling name like in old flow
				};
				const referrer = referralStore.getIn(['byToken', token]);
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
						getMoney: referrer.get('bookingReferralCredits'),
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
		const referrer = referralStore.getIn(['byToken', token]);
		const currency = cityStore.getIn([
			'currencyByCode',
			referrer.get('currencyCode'),
		]);
		const firstName = getFirstName(referrer.get('name'));
		const referrerImage = referrer.get('imageUrl');
		const credit =
			currency.get('localSymbol') + referrer.get('signupReferralCredits');
		const inviteCredit =
			currency.get('localSymbol') +
			referrer.get('bookingReferralCredits');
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
	const allCategoryIds = getAllCategoryIds(state);
	const topCategoryIds = allCategoryIds.slice(0, 8);
	const citiesMap = getCitiesMap(state);
	const productIds = getProductIdListFromState(state, SORT_TYPE.POPULARITY);
	return {
		cityStore: state.get('cityStore'),
		citiesMap,
		userStore: getUser(state),
		topCategoryIds,
		productIds,
		referralStore: state.get('referralStore'),
		token: ownProps.params.token,
		location,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cookies }) {
		dispatch(fetchCities());
		dispatch(fetchUserDetails({ cookies }));
		dispatch(fetchSuperCategoriesAll({ lang: ownProps.params.lang }));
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

const fetchData = ({ store, params, cookies, req }) => {
	const { token } = params;
	return Promise.all([
		store.dispatch(fetchReferralInformation({ req, token })),
		store.dispatch(fetchCities()),
		store.dispatch(fetchUserDetails({ req, cookies })),
		store.dispatch(fetchSuperCategoriesAll({ lang: params.lang })),
		store.dispatch(
			fetchProductList({
				cityCode: 'DUBAI',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: 'PARIS',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: params.lang,
				req,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: 'NEW_YORK',
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: params.lang,
				req,
			}),
		),
	]);
};

const checkForRedirect = ({ params }) => {
	const { token } = params;
	return fetch(`${getApiBaseUrl()}/api/v1/referral-info/get/${token}`)
		.then(response => response.json())
		.then(json => {
			if (json.error) {
				Promise.reject(json.error);
			} else {
				Promise.resolve();
			}
		})
		.catch(err => {
			if (err.response && err.response.status === 500)
				return Promise.reject(notFound());
			return Promise.reject(err);
		});
};

const prePush = pageInfo => checkForRedirect(pageInfo);

const getTitle = () => 'Headout - Your City On-Demand';

const getCanonicalUrl = ({ params }) => `/invite/${params.token}`;

const isNoIndex = () => true;

const serverFunctions = {
	getTitle,
	getCanonicalUrl,
	isNoIndex,
	prePush,
	preRender: fetchData,
};

const connectReferralPage = connect(mapStateToProps, mapDispatchToProps);

export default ReferralPageElements;

export { serverFunctions, connectReferralPage };
