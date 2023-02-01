/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import withCookies from 'HOC/withCookies';

/* Components/Containers */
import UniversalSearch from './universalSearch';
import Conditional from './conditional';

/* Constants */
import { SEARCH_LOCATION } from 'Constants/constants';

/* Utilities */
import { getBaseHost } from 'Utils/urlUtils';
import { getDomainConfig } from 'Utils/stateUtils';

/* Context */
import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const UniversalSearchStripStyled = styled.div`
	:not(.mid-location) {
		.city-selector-wrapper {
			margin: auto;
			height: 4.8rem !important;
			border-radius: 0.8rem !important;
			border: 1px solid ${colors.GREY['E2']};

			input {
				width: 80% !important;
				margin-left: 0.8rem;

				&::placeholder {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
				}
			}

			.location-pin-icon {
				width: 1.6rem;
				height: 1.6rem;
			}
		}

		.universal-dropdown-container {
			top: 5.6rem;
		}
	}
`;

class UniversalSearchStrip extends React.Component {
	static propTypes = {
		searchLocation: PropTypes.string,
		onCityChange: PropTypes.func,
		shallNotTransit: PropTypes.bool,
		host: PropTypes.string,
		showCitiesList: PropTypes.bool,
		showSearch: PropTypes.bool,
		handleSearchBarDropdown: PropTypes.func,
		searchBarDropdownStatus: PropTypes.string,
	};

	static defaultProps = {
		host: getBaseHost(),
	};

	onCitySelected = nextCityCode => {
		const { onCityChange } = this.props;
		const cookies = this.context;
		if (onCityChange) {
			onCityChange({ cityCode: nextCityCode, cookies });
		}
	};

	render() {
		const {
			lang,
			location,
			searchLocation,
			shallNotTransit,
			showCitiesList,
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchBarDropdownStatus,
			autoScrollOnFocus,
		} = this.props;
		const universalSearchStripClassName = classNames({
			'universal-search-strip': true,
			'mid-location': searchLocation === SEARCH_LOCATION.MID,
		});
		return (
			<AlgoliaSearchContext.Consumer>
				{algoliaSearchIndexes => (
					<UniversalSearchStripStyled
						className={universalSearchStripClassName}
					>
						<Conditional if={showCitiesList}>
							<UniversalSearch
								onCitySelected={this.onCitySelected}
								shallNotTransit={shallNotTransit}
								lang={lang}
								location={location}
								searchLocation={searchLocation}
								{...algoliaSearchIndexes}
								setFetchNearbyCities={setFetchNearbyCities}
								searchBarDropdownStatus={
									searchBarDropdownStatus
								}
								handleSearchBarDropdown={
									handleSearchBarDropdown
								}
								autoScrollOnFocus={autoScrollOnFocus}
							/>
						</Conditional>
					</UniversalSearchStripStyled>
				)}
			</AlgoliaSearchContext.Consumer>
		);
	}
}

const mapStateToProps = state => ({
	showCitiesList: getDomainConfig(state)?.['showCitiesList'],
	showSearch: getDomainConfig(state)?.['showSearch'],
});

export default withCookies(
	connect(mapStateToProps, null)(UniversalSearchStrip),
);
