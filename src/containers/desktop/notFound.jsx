import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { changeCity } from 'Actions/city';
import StateUtils from 'Utils/stateUtils';
import { SEARCH_LOCATION } from 'Constants/constants';
import CitySelectorSearchStrip from 'Components/common/citySelectorSearchStrip';
import EmbedSVG from 'Components/common/embedSVG';
import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import { strings } from 'Constants/strings';
import AlertSvg from 'Static/svg/alert.svg';

const NotFoundElements = props => {
	const { host } = props;
	return (
		<div id='not-found-page'>
			<div id='main-fold-wrapper'>
				<div id='main-fold-content'>
					<div id='page-header'>
						<EmbedSVG path={AlertSvg} symbolID='notfound' />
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
				{...props}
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
};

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
	cookies: PropTypes.object,
	host: PropTypes.string.isRequired,
};

const NotFound = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(NotFoundElements),
);

export default NotFound;
