import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Analytics from 'Utils/analytics';
import StateUtils from 'Utils/stateUtils';
import EmbedSVG from 'Components/core/common/embedSVG';
import EnvUtils from 'Utils/envUtils';

class ErrorElements extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.errorSvgPath = require('Static/svg/alert.svg');
	}

	componentDidMount() {
		Analytics.sendPageView({ pageType: Analytics.PageTypes.ERROR_SCREEN });
	}

	render() {
		return (
			<div id='error-page'>
				<div id='main-fold-wrapper'>
					<div id='main-fold-content'>
						<div id='page-header'>
							<EmbedSVG
								path={this.errorSvgPath}
								symbolID='error'
							/>
							<div id='section-error-code'>
								<h1>500</h1>
								<h2>
									Check back in a minute, we are working on it
								</h2>
							</div>
						</div>
					</div>
				</div>
				{EnvUtils.isProductionEnvironment() ? null : (
					<div className='core-column-container'>
						<h2>Error Info</h2>
						<p>{this.props.errorInfo}</p>
					</div>
				)}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	currentPage: StateUtils.getCurrentPage(state),
	errorInfo: StateUtils.getErrorInfo(state),
});

ErrorElements.propTypes = {
	currentPage: PropTypes.string.isRequired,
	errorInfo: PropTypes.string,
};

const Error = connect(mapStateToProps)(ErrorElements);

export default Error;
