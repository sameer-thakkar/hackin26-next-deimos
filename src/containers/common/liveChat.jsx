import React from 'react';
import LiveChatDesktop from 'Components/desktop/liveChat';
import LiveChatMobile from 'Components/mobile/liveChat';
import PlatformUtils from 'Utils/platformUtils';

const LiveChat = () => {
	const liveChatDesktop = <LiveChatDesktop key='desktop-live-chat' />;
	const liveChatMobile = <LiveChatMobile key='mobile-live-chat' />;
	return PlatformUtils.isDesktop() ? liveChatDesktop : liveChatMobile;
};

export default LiveChat;
