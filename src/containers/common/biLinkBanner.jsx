import React from 'react';
import { connect } from 'react-redux';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { UrgencyBannerSticky } from '@headout/aqua';

const BiLinkBanner = ({
	location,
	setShowTimerPopUp,
	isBiLinkCouponApplied,
	shouldRemoveUrgencyBanner,
	isDesktop,
}) => {
	const shouldShowBannerMobile =
		!doesCurrentRouteIncludeString('help', location) ||
		!doesCurrentRouteIncludeString('profile', location) ||
		!doesCurrentRouteIncludeString('search', location);

	return isDesktop ? (
		<UrgencyBannerSticky
			biLink={location.query.bi}
			setShowTimerPopUp={setShowTimerPopUp}
			shouldRemoveUrgencyBanner={shouldRemoveUrgencyBanner}
			isBiLinkCouponAutoApplied={isBiLinkCouponApplied}
		/>
	) : (
		shouldShowBannerMobile && (
			<UrgencyBannerSticky
				biLink={location.query.bi}
				setShowTimerPopUp={setShowTimerPopUp}
				shouldRemoveUrgencyBanner={shouldRemoveUrgencyBanner}
				isBiLinkCouponAutoApplied={isBiLinkCouponApplied}
			/>
		)
	);
};

const mapStateToProps = state => ({
	shouldRemoveUrgencyBanner: state?.biLinkStore?.shouldRemoveUrgencyBanner,
	isBiLinkCouponApplied: state?.biLinkStore?.isBiLinkCouponApplied,
});

export default connect(mapStateToProps, null)(BiLinkBanner);
