import React from 'react';
import Analytics from 'Utils/analytics';
import EmbedSVG from 'Components/core/common/embedSVG';
import { PAGE_TYPES, SEARCH_LOCATION } from 'Constants/constants';
import SearchBox from 'Components/common/searchBox';
import { fetchCities } from 'Thunks/city';
import { notFound } from 'Server/errors';

class NotFound extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.errorSvgPath = require('../../../static/svg/alert.svg');
	}
	componentDidMount() {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.NOT_FOUND_SCREEN,
		});
	}
	handleSearchFocus() {
		const top = this.searchContainer.offsetTop - 100;
		if (window) {
			window.scrollTo(0, top);
		}
	}
	render() {
		return (
			<div id='not-found-page'>
				<div id='main-fold-wrapper'>
					<div id='main-fold-content'>
						<div id='page-header'>
							<EmbedSVG
								path={this.errorSvgPath}
								symbolID='notfound'
							/>
							<h1>404</h1>
							<h2>
								The page you are looking for cannot be found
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
			</div>
		);
	}
}

const prePush = ({ location }) =>
	Promise.reject(notFound(`Route not found: ${location.pathname}`));

const preRender = ({ store }) => store.dispatch(fetchCities());

NotFound.prePush = prePush;
NotFound.preRender = preRender;

export default NotFound;
