import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import StateUtils from 'Utils/stateUtils';
import { loadChat } from 'Utils/chatUtils';
import { LIVE_CHAT_DELAY } from 'Constants/constants';

class LiveChat extends React.Component {
	static propTypes = {
		isBot: PropTypes.bool.isRequired,
		isHelpPage: PropTypes.bool,
		hideForm: PropTypes.func,
	};

	componentDidMount() {
		const { isBot, isHelpPage, hideForm } = this.props;
		if (!isBot) {
			isHelpPage
				? loadChat({
						isDelayed: false,
						hideChatBubble: true,
						isHelpPage,
						hideForm,
				  })
				: setTimeout(() => {
						loadChat({
							isDelayed: false,
							hideChatBubble: true,
							isHelpPage,
							hideForm,
						});
				  }, LIVE_CHAT_DELAY);
		}
	}

	render() {
		return null;
	}
}

const mapStateToProps = (state, _ownProps) => ({
	isBot: StateUtils.isBot(state),
});

export default connect(mapStateToProps, null)(LiveChat);
