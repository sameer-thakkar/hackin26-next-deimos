import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import StateUtils from 'Utils/stateUtils';
import EnvUtils from 'Utils/envUtils';
import { loadChat } from 'Utils/chatUtils';
import { LIVE_CHAT_DELAY } from 'Constants/constants';

class LiveChat extends React.Component {
	static propTypes = {
		isBot: PropTypes.bool.isRequired,
	};

	componentDidMount() {
		const { isBot } = this.props;
		if (!EnvUtils.isServer() && !window.LC_API && !isBot) {
			setTimeout(() => {
				loadChat({ isDelayed: false, isMobile: false });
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

export default connect(
	mapStateToProps,
	null,
)(LiveChat);
