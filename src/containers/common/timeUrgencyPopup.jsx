import React from 'react';
import { connect } from 'react-redux';
import {withRouter} from 'next/router';
import TimerPopupDesktop from 'Components/desktop/timerPopup';
import TimerPopupMobile from 'Components/mobile/timerPopup';
import PlatformUtils from 'Utils/platformUtils';

const TimeUrgencyPopup = ({router:location , city, showTimerPopUp, setShowTimerPopUp})  => {
    const desktopTimerPopup =
        <TimerPopupDesktop
            key='desktop-timer-Popup'
            location={location}
            city={city}
        />;
    const mobileTimerPopup =
        <TimerPopupMobile
            key='mobile-timer-Popup'
            location={location}
            city={city}
            showTimerPopUp={showTimerPopUp}
            setShowTimerPopUp={setShowTimerPopUp}
        /> ;
    return PlatformUtils.isDesktop() ? desktopTimerPopup : mobileTimerPopup;
};

const mapStateToProps = (state) => ({
    city: state.get('city'),
});


export default withRouter(connect(mapStateToProps, null)(TimeUrgencyPopup));
