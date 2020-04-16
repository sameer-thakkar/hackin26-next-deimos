import React from 'react';
import LiveChatDesktop from 'Components/desktop/liveChat';
import LiveChatMobile from 'Components/mobile/liveChat';
import PlatformUtils from 'Utils/platformUtils';

const LiveChat = () => {
	const desktopHeader = <LiveChatDesktop key='desktop-live-chat' />;
	const mobileHeader = <LiveChatMobile key='mobile-live-chat' />;
	return PlatformUtils.isDesktop() ? desktopHeader : mobileHeader;
};

export default LiveChat;
