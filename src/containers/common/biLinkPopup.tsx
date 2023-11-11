import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';

import {
	getUrgencyBannerSettingFromStore,
	updateUrgencyBannerSetting,
	UrgencyBannerPopup,
} from '@headout/aqua';

import { decodeUtf8BiLink, getBannerInfo } from 'Utils/biLinkHelperUtils';
import { getProductIdFromLocation } from 'Utils/productUtils';
import { getUserGeoLocation } from 'Utils/stateUtils';
import { checkRouteMatch } from 'Utils/urlUtils';

import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';

import { HARDCODED_BILINKS } from 'Constants/constants';

const BiLinkPopup = ({
	location,
	city,
	showTimerPopUp,
	setShowTimerPopUp,
	isBiLinkCouponApplied,
	onShouldRemoveUrgencyBanner,
	onUrgencyBannerCouponApplied,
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
		checkRouteMatch('/apps', location)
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

		const currentProductId: string = getProductIdFromLocation(location);
		const biLinkCode = (HARDCODED_BILINKS as Record<string, string>)[
			currentProductId
		];

		if (biLinkCode) {
			setBiLink(biLinkCode);
		} else {
			setBiLink(location.query.bi);
		}

		handleUrgencyBanner();
	}, [location]);

	return (
		<UrgencyBannerPopup
			biLink={biLink}
			setShowTimerPopUp={setShowTimerPopUp}
			showTimerPopUp={showTimerPopUp}
			isBiLinkCouponAutoApplied={isBiLinkCouponApplied}
			canCurrentPageShowPopup={canCurrentPageShowPopup}
		/>
	);
};

const mapStateToProps = (state: any) => ({
	city: state?.city,
	userGeoLocation: getUserGeoLocation(state),
	isBiLinkCouponApplied: state?.biLinkStore?.isBiLinkCouponApplied,
});

const mapDispatchToProps = (dispatch: any) => ({
	requestUserGeoLocation() {
		dispatch(fetchUserGeoLocation());
	},
	onUrgencyBannerCouponApplied: setUrgencyBannerCouponApplied,
	onShouldRemoveUrgencyBanner: setShouldRemoveUrgencyBanner,
});

export default connect(mapStateToProps, mapDispatchToProps)(BiLinkPopup);
