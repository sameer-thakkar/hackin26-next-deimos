import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import PropTypes from 'prop-types';
import HtmlSection from 'Components/common/htmlSection';
import { helpPageContent } from 'Constants/helpPageContent';
import EnvUtils from 'Utils/envUtils';
import StateUtils from 'Utils/stateUtils';
import { loadChat } from 'Utils/chatUtils';
import { changePage } from 'Actions/page';
import { PAGE_TYPES } from 'Constants/constants';

class HelpPage extends React.Component {
	static propTypes = {
		isBot: PropTypes.bool.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const { isBot, onMountDispatch } = this.props;
		onMountDispatch();
		// Loading the chat if not loaded yet
		if (!EnvUtils.isServer() && !isBot) {
			loadChat({ isDelayed: true, isMobile: true });
		}
	}

	render() {
		return (
			<div className={'custom-page-wrapper-mobile'}>
				<HtmlSection
					htmlContent={helpPageContent}
					disableTranslate={true}
					isCustomPage={true}
				/>
			</div>
		);
	}
}

const mapStateToProps = (state, _ownProps) => ({
	isBot: StateUtils.isBot(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPES.HELP_PAGE));
	},
});

export default withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(HelpPage),
);
