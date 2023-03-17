import React, { useState, useEffect } from 'react';
import { connect } from 'react-redux';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { getUserGeoLocation } from 'Utils/stateUtils';
import { decodeUtf8BiLink, getBannerInfo } from 'Utils/biLinkHelperUtils';
import {
	UrgencyBannerPopup,
	shouldActivateBiLinkSetup,
	getUrgencyBannerSettingFromStore,
	updateUrgencyBannerSetting,
} from '@headout/aqua';
import { checkRouteMatch } from 'Utils/urlUtils';
import {
	setUrgencyBannerCouponApplied,
	setShouldRemoveUrgencyBanner,
} from 'Actions/biLink';

const BiLinkPopup = ({
	location,
	city,
	showTimerPopUp,
	setShowTimerPopUp,
	userGeoLocation,
	isBiLinkCouponApplied,
	onShouldRemoveUrgencyBanner,
	onUrgencyBannerCouponApplied,
}) => {
	const { href } = location;
	const [showTimerBanner, setShowTimerBanner] = useState(true);
	const [biLink, setBiLink] = useState(location.query.bi);
	let bannerInfoFromBiLink = getBannerInfo(location, city);
	const { applyUtfDecoding } = bannerInfoFromBiLink;
	if (applyUtfDecoding) {
		bannerInfoFromBiLink = decodeUtf8BiLink(location);
	}

	const removePopup =
		checkRouteMatch('confirmation', location) ||
		checkRouteMatch('help', location) ||
		checkRouteMatch('voucher', location) ||
		checkRouteMatch('manage-booking', location) ||
		checkRouteMatch('profile', location) ||
		checkRouteMatch('search', location);

	useEffect(() => {
		const { enableGeoLocationDiscount } = bannerInfoFromBiLink;
		if (!enableGeoLocationDiscount) {
			setShowTimerBanner(true);
		}
	}, []);

	useEffect(() => {
		if (userGeoLocation) {
			const { isUserCountrySameAsCurrentCountryCode } = userGeoLocation;
			const { enableGeoLocationDiscount } = bannerInfoFromBiLink;
			if (
				isUserCountrySameAsCurrentCountryCode === false &&
				enableGeoLocationDiscount &&
				href !== '/'
			) {
				setShowTimerBanner(true);
			}
		}
	}, [userGeoLocation]);

	useEffect(() => {
		(async () => {
			const biParam = await shouldActivateBiLinkSetup();
			if (biParam && !checkRouteMatch('confirmation', location)) {
				setBiLink(biParam);
			}
		})();
	}, [location]);

	useEffect(() => {
		onShouldRemoveUrgencyBanner(false);
		onUrgencyBannerCouponApplied(false);

		const handleUrgencyBanner = async () => {
			const urgencyBannerSetting =
				await getUrgencyBannerSettingFromStore();

			const { coupon, shouldActivate, biParam, promotionType } =
				urgencyBannerSetting ?? {};

			if (shouldActivate && biParam && !removePopup) {
				updateUrgencyBannerSetting(false, coupon, promotionType);
				setBiLink(biParam);
			}
		};

		handleUrgencyBanner();
	}, [location]);

	return (
		<UrgencyBannerPopup
			biLink={biLink}
			setShowTimerPopUp={setShowTimerPopUp}
			showTimerPopUp={showTimerPopUp}
			isBiLinkCouponAutoApplied={isBiLinkCouponApplied}
		/>
	);
};

const mapStateToProps = state => ({
	city: state?.city,
	userGeoLocation: getUserGeoLocation(state),
	isBiLinkCouponApplied: state?.biLinkStore?.isBiLinkCouponApplied,
});

const mapDispatchToProps = dispatch => ({
	requestUserGeoLocation() {
		dispatch(fetchUserGeoLocation());
	},
	onUrgencyBannerCouponApplied: setUrgencyBannerCouponApplied,
	onShouldRemoveUrgencyBanner: setShouldRemoveUrgencyBanner,
});

export default connect(mapStateToProps, mapDispatchToProps)(BiLinkPopup);
