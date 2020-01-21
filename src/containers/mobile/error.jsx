import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Analytics from 'Utils/analytics';
import EmbedSVG from 'Components/core/common/embedSVG';
import { PAGE_TYPES, SEARCH_LOCATION } from 'Constants/constants';
import SearchBox from 'Components/common/searchBox';
import { fetchCities } from 'Thunks/city';
import EnvUtils from 'Utils/envUtils';
import StateUtils from 'Utils/stateUtils';

class ErrorElements extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.errorSvgPath = require('../../../static/svg/alert.svg');
	}

	componentDidMount() {
		Analytics.sendPageView({ pageType: Analytics.PageTypes.ERROR_SCREEN });
	}

	handleSearchFocus() {
		const top = this.searchContainer.offsetTop - 100;
		if (window) {
			window.scrollTo(0, top);
		}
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
							<h1>500</h1>
							<h2>
								Check back in a minute, we are working on it
							</h2>
						</div>
					</div>
				</div>
				<div
					className='search-container'
					ref={node => (this.searchContainer = node)}
				>
					<SearchBox
						currentPage={PAGE_TYPES.NOT_FOUND}
						onFocusCallback={this.handleSearchFocus}
						searchLocation={SEARCH_LOCATION.MID}
					/>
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

ErrorElements.propTypes = {
	errorInfo: PropTypes.string.isRequired,
};

const mapStateToProps = state => ({
	errorInfo: StateUtils.getErrorInfo(state),
});

const Error = connect(mapStateToProps)(ErrorElements);

const preRender = ({ store }) => store.dispatch(fetchCities());

Error.preRender = preRender;

export default Error;
