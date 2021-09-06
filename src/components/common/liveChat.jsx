import PropTypes from 'prop-types';
import React from 'react';
import { loadChat } from 'Utils/chatUtils';
import { LIVE_CHAT_DELAY } from 'Constants/constants';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

const LiveChat = ({ isBot, location }) => {
	React.useEffect(() => {
		const isHelpPage = doesCurrentRouteIncludeString('/help', location);
		if (!isBot) {
			isHelpPage
				? loadChat({
						isDelayed: false,
						hideChatBubble: true,
				  })
				: setTimeout(() => {
						loadChat({
							isDelayed: false,
							hideChatBubble: true,
						});
				  }, LIVE_CHAT_DELAY);
		}
	}, [isBot, location]);

	return null;
};

LiveChat.propTypes = {
	isBot: PropTypes.bool,
	location: PropTypes.object,
};

export default LiveChat;
