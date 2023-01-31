import React from 'react';
import { connect } from 'react-redux';
import TimerBannerDesktop from 'Components/desktop/timerBanner';
import TimerBannerMobile from 'Components/mobile/timerBanner';
import PlatformUtils from 'Utils/platformUtils';
import { BANNER_TYPES } from 'Constants/constants';
import { getBannerInfo } from 'Utils/biLinkHelperUtils';
import { isNonBookingFlowPage } from 'Utils/bookingFlowUtils';
import { isHelpPage } from 'Utils/urlUtils';

const BiLinkBanner = ({
	location,
	city,
	callback,
	pageNode,
	setShowTimerPopUp,
	currentPage,
}) => {
	const bannerInfoFromBiLink = getBannerInfo(location, city);
	const { type } = bannerInfoFromBiLink;
	const isInformationTypeBanner = type === BANNER_TYPES.INFORMATION;
	const shouldShowTimerBanner =
		isNonBookingFlowPage(location) &&
		!isHelpPage(location) &&
		bannerInfoFromBiLink &&
		!isInformationTypeBanner;

	if (!shouldShowTimerBanner) return null;

	return PlatformUtils.isDesktop() ? (
		<TimerBannerDesktop
			key='desktop-timer-banner'
			location={location}
			currentPage={currentPage}
			city={city}
			bannerInfo={bannerInfoFromBiLink}
			lightBanner={true}
		/>
	) : (
		<TimerBannerMobile
			key='mobile-timer-banner'
			location={location}
			callback={callback}
			pageNode={pageNode}
			setShowTimerPopUp={setShowTimerPopUp}
			bannerInfo={bannerInfoFromBiLink}
			lightBanner={true}
		/>
	);
};

const mapStateToProps = state => ({
	city: state?.city,
});

export default connect(mapStateToProps, null)(BiLinkBanner);
