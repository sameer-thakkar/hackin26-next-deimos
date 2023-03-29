import React from 'react';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';

import { loadChat } from 'Utils/chatUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getDomainConfig } from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { LIVE_CHAT_DELAY } from 'Constants/constants';

const LiveChat = ({ isBot, location }) => {
	const isLiveChatDisabled = useSelector(
		state => getDomainConfig(state)?.disableLiveChat,
	);
	React.useEffect(() => {
		const isHelpPage = doesCurrentRouteIncludeString('/help', location);
		if (!isBot && !isLiveChatDisabled) {
			isHelpPage
				? loadChat({
						isDelayed: false,
						hideChatBubble: true,
				  })
				: setTimeout(() => {
						loadChat({
							isDelayed: false,
							hideChatBubble: PlatformUtils.isDesktop() !== true,
						});
				  }, LIVE_CHAT_DELAY);
		}
	}, [isBot, location, isLiveChatDisabled]);

	return null;
};

LiveChat.propTypes = {
	isBot: PropTypes.bool,
	location: PropTypes.object,
};

export default LiveChat;
