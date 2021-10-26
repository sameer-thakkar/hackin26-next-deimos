import React from 'react';
import { connect } from 'react-redux';
import TimerBannerDesktop from 'Components/desktop/timerBanner';
import TimerBannerMobile from 'Components/mobile/timerBanner';
import PlatformUtils from 'Utils/platformUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { BANNER_TYPES, PAGE_TYPE } from 'Constants/constants';
import { getUserGeoLocation } from 'Utils/stateUtils';
import { getBannerInfo } from 'Utils/biLinkHelperUtils';

const shouldShowTimerBannerDesktop = location => {
	return (
		!doesCurrentRouteIncludeString('svg-tours', location) &&
		!doesCurrentRouteIncludeString('seatmap-tours', location)
	);
};

const shouldShowTimerBannerMobile = location =>
	!doesCurrentRouteIncludeString('seatmap-tours', location) ||
	!doesCurrentRouteIncludeString('help', location);

const shouldShowTimerBanner = ({ currentPage }) => {
	return !(currentPage === PAGE_TYPE.HOME_PAGE);
};

const BiLinkBanner = ({
	location,
	city,
	callback,
	pageNode,
	setShowTimerPopUp,
	currentPage,
	userGeoLocation,
}) => {
	const { href } = location;
	const [showTimerBanner, setShowTimerBanner] = React.useState(true);
	const bannerInfoFromBiLink = getBannerInfo(location, city);
	const { type } = bannerInfoFromBiLink;
	const isInformationTypeBanner = type === BANNER_TYPES.INFORMATION;
	React.useEffect(() => {
		const { enableGeoLocationDiscount } = bannerInfoFromBiLink;
		if (!enableGeoLocationDiscount) {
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
		!isInformationTypeBanner &&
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
		!isInformationTypeBanner &&
		shouldShowTimerBannerMobile(location) &&
		shouldShowTimerBanner({ currentPage }) ? (
			<TimerBannerMobile
				key='mobile-timer-banner'
				location={location}
				city={city}
				callback={callback}
				pageNode={pageNode}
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

export default connect(mapStateToProps, null)(BiLinkBanner);
