import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { changeCity } from 'Actions/city';
import Analytics from 'Utils/analytics';
import { notFound } from 'Server/errors';
import StateUtils from 'Utils/stateUtils';
import { fetchCities } from 'Thunks/city';
import { changePage } from 'Actions/page';
import { PAGE_TYPES, SEARCH_LOCATION } from 'Constants/constants';
import CitySelectorSearchStrip from 'Components/common/citySelectorSearchStrip';
import EmbedSVG from 'Components/core/common/embedSVG';
import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import { strings } from 'Constants/strings';

class NotFoundElements extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.errorSvgPath = require('../../../static/svg/alert.svg');
	}
	componentDidMount() {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.NOT_FOUND_SCREEN,
		});
	}
	render() {
		const { host } = this.props;
		return (
			<div id='not-found-page'>
				<div id='main-fold-wrapper'>
					<div id='main-fold-content'>
						<div id='page-header'>
							<EmbedSVG
								path={this.errorSvgPath}
								symbolID='notfound'
							/>
							<div id='section-error-code'>
								<h1>404</h1>
								<h2>
									The page you are looking for cannot be found
								</h2>
							</div>
						</div>
					</div>
				</div>
				<CitySelectorSearchStrip
					{...this.props}
					host={host}
					shallNotTransit={true}
					searchLocation={SEARCH_LOCATION.MID}
				/>
				<div className='core-column-container'>
					<FeedSectionHeader title={strings.CT_HEADER} />
					<CityCardList />
				</div>
			</div>
		);
	}
}

const mapStateToProps = state => ({
	currentPage: StateUtils.getCurrentPage(state),
	host: StateUtils.getHost(state),
});

const mapDispatchToProps = dispatch => ({
	onCityChange({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
	},
});

NotFoundElements.propTypes = {
	currentPage: PropTypes.string.isRequired,
	onCityChange: PropTypes.func.isRequired,
	cookies: PropTypes.instanceOf(Cookies).isRequired,
	host: PropTypes.string.isRequired,
};

const NotFound = withCookies(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(NotFoundElements),
);

const prePush = ({ location }) =>
	Promise.reject(notFound(`Route not found: ${location.pathname}`));

// fetch cities and categories for header
const preRender = ({ store }) => {
	const { dispatch } = store;
	return Promise.all([
		dispatch(changePage(PAGE_TYPES.NOT_FOUND)),
		dispatch(fetchCities()),
	]);
};

NotFound.preRender = preRender;
NotFound.prePush = prePush;

export default NotFound;
