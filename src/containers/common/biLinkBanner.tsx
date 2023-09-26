import React from 'react';
import { connect } from 'react-redux';

import { UrgencyBannerSticky } from '@headout/aqua';

import { getProductIdFromLocation } from 'Utils/productUtils';
import { checkRouteMatch } from 'Utils/urlUtils';

import { IMG_BILINK_CODE, IMG_TGID } from 'Constants/constants';

const BiLinkBanner = ({
	location,
	setShowTimerPopUp,
	isBiLinkCouponApplied,
	shouldRemoveUrgencyBanner,
}: any) => {
	const canCurrentPageShowSticky = !(
		checkRouteMatch('/confirmation', location) ||
		checkRouteMatch('/help', location) ||
		checkRouteMatch('/voucher', location) ||
		checkRouteMatch('/manage-booking', location) ||
		checkRouteMatch('/profile', location) ||
		checkRouteMatch('/search', location) ||
		checkRouteMatch('/apps', location)
	);

	if (!canCurrentPageShowSticky) {
		return null;
	}

	const biLink =
		getProductIdFromLocation(location) === IMG_TGID
			? IMG_BILINK_CODE
			: location.query.bi;

	return (
		<UrgencyBannerSticky
			biLink={biLink}
			setShowTimerPopUp={setShowTimerPopUp}
			shouldRemoveUrgencyBanner={shouldRemoveUrgencyBanner}
			isBiLinkCouponAutoApplied={isBiLinkCouponApplied}
		/>
	);
};

const mapStateToProps = (state: any) => ({
	shouldRemoveUrgencyBanner: state?.biLinkStore?.shouldRemoveUrgencyBanner,
	isBiLinkCouponApplied: state?.biLinkStore?.isBiLinkCouponApplied,
});

export default connect(mapStateToProps, null)(BiLinkBanner);
