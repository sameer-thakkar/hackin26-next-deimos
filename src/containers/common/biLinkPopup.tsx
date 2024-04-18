import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';

import {
	getUrgencyBannerSettingFromStore,
	updateUrgencyBannerSetting,
	UrgencyBannerPopup,
} from '@headout/aqua';

import { decodeUtf8BiLink, getBannerInfo } from 'Utils/biLinkHelperUtils';
import { getProductIdFromLocation, getTgidBilink } from 'Utils/productUtils';
import { getCurrentPage, getUserGeoLocation } from 'Utils/stateUtils';
import { checkRouteMatch } from 'Utils/urlUtils';

import { fetchTgidBilinkConfig } from 'Thunks/bilink';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';

import { PAGE_TYPE } from 'Constants/constants';

export type TBilinkConfig = {
	[key: string]: {
		bi: string;
		startTime: string;
		endTime: string;
	};
};

const BiLinkPopup = ({
	location,
	city,
	showTimerPopUp,
	setShowTimerPopUp,
	isBiLinkCouponApplied,
	onShouldRemoveUrgencyBanner,
	onUrgencyBannerCouponApplied,
	tgidBilink,
	requestBilinkConfig,
	currentPage,
}: any) => {
	const [biLink, setBiLink] = useState(location.query.bi);
	let bannerInfoFromBiLink = getBannerInfo(location, city);
	const { applyUtfDecoding } = bannerInfoFromBiLink;
	if (applyUtfDecoding) {
		bannerInfoFromBiLink = decodeUtf8BiLink(location);
	}

	const canCurrentPageShowPopup = !(
		checkRouteMatch('/confirmation', location) ||
		checkRouteMatch('/help', location) ||
		checkRouteMatch('/voucher', location) ||
		checkRouteMatch('/manage-booking', location) ||
		checkRouteMatch('/profile', location) ||
		checkRouteMatch('/search', location) ||
		checkRouteMatch('/apps', location) ||
		checkRouteMatch('/choose-alternative', location)
	);

	useEffect(() => {
		onShouldRemoveUrgencyBanner(false);
		onUrgencyBannerCouponApplied(false);

		const handleUrgencyBanner = async () => {
			const urgencyBannerSetting =
				await getUrgencyBannerSettingFromStore();

			const { coupon, shouldActivate, biParam, promotionType } =
				urgencyBannerSetting ?? {};

			if (shouldActivate && biParam && canCurrentPageShowPopup) {
				// @ts-expect-error TS(2345): Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
				updateUrgencyBannerSetting(false, coupon, promotionType);
				setBiLink(biParam);
			}
		};

		setBiLink(location.query.bi);
		handleUrgencyBanner();
	}, [location]);

	useEffect(() => {
		const currentProductId = getProductIdFromLocation(location);
		if (currentProductId && currentPage === PAGE_TYPE.EXPERIENCE) {
			requestBilinkConfig();
		}
	}, [requestBilinkConfig, location]);

	return (
		<UrgencyBannerPopup
			biLink={tgidBilink || biLink}
			setShowTimerPopUp={setShowTimerPopUp}
			showTimerPopUp={showTimerPopUp}
			isBiLinkCouponAutoApplied={isBiLinkCouponApplied}
			canCurrentPageShowPopup={canCurrentPageShowPopup}
		/>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	city: state?.city,
	userGeoLocation: getUserGeoLocation(state),
	isBiLinkCouponApplied: state?.biLinkStore?.isBiLinkCouponApplied,
	tgidBilink: getTgidBilink(state, ownProps.location),
	currentPage: getCurrentPage(state),
});

const mapDispatchToProps = (dispatch: any) => ({
	requestUserGeoLocation() {
		dispatch(fetchUserGeoLocation());
	},
	requestBilinkConfig() {
		dispatch(fetchTgidBilinkConfig());
	},
	onUrgencyBannerCouponApplied: setUrgencyBannerCouponApplied,
	onShouldRemoveUrgencyBanner: setShouldRemoveUrgencyBanner,
});

export default connect(mapStateToProps, mapDispatchToProps)(BiLinkPopup);
