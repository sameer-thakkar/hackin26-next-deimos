import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { changeCity } from 'Actions/city';
import { getCurrentPage, getHost } from 'Utils/stateUtils';
import { SEARCH_LOCATION } from 'Constants/constants';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import CityCardList from 'Components/common/cityCardListV2';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import { strings } from 'Constants/strings';
import { NotfoundSvg } from 'Assets/svg/alert';

const NotFoundElements = props => {
	const { host, setFetchNearbyCities } = props;
	return (
		<div id='not-found-page'>
			<div id='main-fold-wrapper'>
				<div id='main-fold-content'>
					<div id='page-header'>
						<NotfoundSvg />
						<div id='section-error-code'>
							<h1>404</h1>
							<h2>
								The page you are looking for cannot be found
							</h2>
						</div>
					</div>
				</div>
			</div>
			<UniversalSearchStrip
				{...props}
				host={host}
				shallNotTransit={true}
				searchLocation={SEARCH_LOCATION.MID}
				setFetchNearbyCities={setFetchNearbyCities}

			/>
			<div className='core-column-container'>
				<FeedSectionHeader title={strings.CT_HEADER} />
				<CityCardList />
			</div>
		</div>
	);
};

const mapStateToProps = state => ({
	currentPage: getCurrentPage(state),
	host: getHost(state),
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
