import React from 'react';
import { connect } from 'react-redux';
import TimerBannerDesktop from 'Components/desktop/timerBanner';
import TimerBannerMobile from 'Components/mobile/timerBanner';
import PlatformUtils from 'Utils/platformUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { PAGE_TYPES } from 'Constants/constants';

const shouldShowTimerBannerDesktop = location => {
	return (
		!doesCurrentRouteIncludeString('svg-variant', location) &&
		!doesCurrentRouteIncludeString('seatmap-variant', location)
	);
};

const shouldShowTimerBannerMobile = location =>
	!doesCurrentRouteIncludeString('seatmap-variant', location) ||
	!doesCurrentRouteIncludeString('help', location);

const shouldShowTimerBanner = ({ currentPage }) => {
	return !(
		currentPage === PAGE_TYPES.CITY_FEED ||
		currentPage === PAGE_TYPES.NON_CITY_FEED
	);
};

const TimeUrgencyBanner = ({
	location,
	city,
	callback,
	setShowTimerPopUp,
	currentPage,
}) => {
	const desktopTimerBanner = shouldShowTimerBannerDesktop(location) ? (
		<TimerBannerDesktop
			key='desktop-timer-banner'
			location={location}
			currentPage={currentPage}
			city={city}
		/>
	) : null;
	const mobileTimerBanner =
		shouldShowTimerBannerMobile(location) &&
		shouldShowTimerBanner({ city, currentPage }) ? (
			<TimerBannerMobile
				key='mobile-timer-banner'
				location={location}
				city={city}
				callback={callback}
				currentPage={currentPage}
				setShowTimerPopUp={setShowTimerPopUp}
			/>
		) : null;
	return PlatformUtils.isDesktop() ? desktopTimerBanner : mobileTimerBanner;
};

const mapStateToProps = state => ({
	city: state.get('city'),
});

export default connect(mapStateToProps, null)(TimeUrgencyBanner);
