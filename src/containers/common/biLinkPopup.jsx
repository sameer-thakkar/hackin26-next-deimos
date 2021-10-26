import React from 'react';
import { connect } from 'react-redux';
import TimerPopupDesktop from 'Components/desktop/timerPopup';
import TimerPopupMobile from 'Components/mobile/timerPopup';
import PlatformUtils from 'Utils/platformUtils';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { getUser, getUserGeoLocation } from 'Utils/stateUtils';
import { getBannerInfo } from 'Utils/biLinkHelperUtils';

const BiLinkPopup = ({
	location,
	city,
	showTimerPopUp,
	setShowTimerPopUp,
	userGeoLocation,
	user,
}) => {
	const { href } = location;
	const [showTimerBanner, setShowTimerBanner] = React.useState(true);
	const bannerInfoFromBiLink = getBannerInfo(location, city);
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
	const desktopTimerPopup = showTimerBanner && bannerInfoFromBiLink && (
		<TimerPopupDesktop
			key='desktop-timer-Popup'
			location={location}
			city={city}
			bannerInfo={bannerInfoFromBiLink}
			user={user}
		/>
	);
	const mobileTimerPopup = showTimerBanner && bannerInfoFromBiLink && (
		<TimerPopupMobile
			key='mobile-timer-Popup'
			location={location}
			city={city}
			showTimerPopUp={showTimerPopUp}
			setShowTimerPopUp={setShowTimerPopUp}
			bannerInfo={bannerInfoFromBiLink}
			user={user}
		/>
	);
	return PlatformUtils.isDesktop() ? desktopTimerPopup : mobileTimerPopup;
};

const mapStateToProps = state => ({
	city: state.get('city'),
	userGeoLocation: getUserGeoLocation(state),
	user: getUser(state),
});

const mapDispatchToProps = dispatch => ({
	requestUserGeoLocation() {
		dispatch(fetchUserGeoLocation());
	},
});

export default connect(mapStateToProps, mapDispatchToProps)(BiLinkPopup);
