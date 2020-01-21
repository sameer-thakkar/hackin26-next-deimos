import React from 'react';
import LiveChatDesktop from 'Components/desktop/liveChat';
import LiveChatMobile from 'Components/mobile/liveChat';
import PlatformUtils from 'Utils/platformUtils';
import UrlUtils from "Utils/urlUtils";


const shouldShowLiveChat = (location) => {
    return !UrlUtils.doesLocationIncludeString('help', location);
};

const LiveChat  = ()  => {
    const desktopHeader = shouldShowLiveChat() ? <LiveChatDesktop key='desktop-live-chat'  /> : null;
    const mobileHeader = <LiveChatMobile key='mobile-live-chat' />;
    return PlatformUtils.isDesktop() ? desktopHeader : mobileHeader;
};

export default LiveChat;
