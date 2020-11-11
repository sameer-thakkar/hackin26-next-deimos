import React from 'react';
import { connect } from 'react-redux';
import TimerBannerDesktop from 'Components/desktop/timerBanner';
import TimerBannerMobile from 'Components/mobile/timerBanner';
import PlatformUtils from 'Utils/platformUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { PAGE_TYPE } from 'Constants/constants';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { getUserGeoLocation } from 'Utils/stateUtils';
import { getBannerInfo } from 'Utils/biLinkHelperUtils';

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
	return !(currentPage === PAGE_TYPE.HOME_PAGE);
};

const TimeUrgencyBanner = ({
	location,
	city,
	callback,
	setShowTimerPopUp,
	currentPage,
	requestUserGeoLocation,
	userGeoLocation,
}) => {
	const { href } = location;
	const [showTimerBanner, setShowTimerBanner] = React.useState(false);
	const bannerInfoFromBiLink = getBannerInfo(location, city);
	React.useEffect(() => {
		const { enableGeoLocationDiscount } = bannerInfoFromBiLink;
		if (enableGeoLocationDiscount) {
			requestUserGeoLocation();
		} else {
			setShowTimerBanner(true);
		}
	}, []);
	React.useEffect(() => {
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
	const desktopTimerBanner =
		showTimerBanner &&
		bannerInfoFromBiLink &&
		shouldShowTimerBannerDesktop(location) ? (
			<TimerBannerDesktop
				key='desktop-timer-banner'
				location={location}
				currentPage={currentPage}
				city={city}
				bannerInfo={bannerInfoFromBiLink}
			/>
		) : null;
	const mobileTimerBanner =
		showTimerBanner &&
		bannerInfoFromBiLink &&
		shouldShowTimerBannerMobile(location) &&
		shouldShowTimerBanner({ currentPage }) ? (
			<TimerBannerMobile
				key='mobile-timer-banner'
				location={location}
				city={city}
				callback={callback}
				currentPage={currentPage}
				setShowTimerPopUp={setShowTimerPopUp}
				bannerInfo={bannerInfoFromBiLink}
			/>
		) : null;
	return PlatformUtils.isDesktop() ? desktopTimerBanner : mobileTimerBanner;
};

const mapStateToProps = state => ({
	city: state.get('city'),
	userGeoLocation: getUserGeoLocation(state),
});

const mapDispatchToProps = dispatch => ({
	requestUserGeoLocation() {
		dispatch(fetchUserGeoLocation());
	},
});

export default connect(mapStateToProps, mapDispatchToProps)(TimeUrgencyBanner);
