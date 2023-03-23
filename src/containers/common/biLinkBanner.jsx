import React from 'react';
import { connect } from 'react-redux';
import { UrgencyBannerSticky } from '@headout/aqua';
import { checkRouteMatch } from 'Utils/urlUtils';

const BiLinkBanner = ({
	location,
	setShowTimerPopUp,
	isBiLinkCouponApplied,
	shouldRemoveUrgencyBanner,
}) => {
	const removeSticky =
		checkRouteMatch('/confirmation', location) ||
		checkRouteMatch('/help', location) ||
		checkRouteMatch('/voucher', location) ||
		checkRouteMatch('/manage-booking', location) ||
		checkRouteMatch('/profile', location) ||
		checkRouteMatch('/search', location);

	if (removeSticky) {
		return null;
	}

	return (
		<UrgencyBannerSticky
			biLink={location.query.bi}
			setShowTimerPopUp={setShowTimerPopUp}
			shouldRemoveUrgencyBanner={shouldRemoveUrgencyBanner}
			isBiLinkCouponAutoApplied={isBiLinkCouponApplied}
		/>
	);
};

const mapStateToProps = state => ({
	shouldRemoveUrgencyBanner: state?.biLinkStore?.shouldRemoveUrgencyBanner,
	isBiLinkCouponApplied: state?.biLinkStore?.isBiLinkCouponApplied,
});

export default connect(mapStateToProps, null)(BiLinkBanner);
