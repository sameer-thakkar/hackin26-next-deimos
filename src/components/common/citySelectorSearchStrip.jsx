import React from 'react';
import PropTypes from 'prop-types';
import { isWhitelabel } from 'Utils/hostUtils';
import UrlUtils from 'Utils/urlUtils';
import CitySelector from './citySelector';
import Conditional from '../core/common/conditional';
import SearchBox from './searchBox';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import CookiesContext from "../../../src/contexts/cookiesContext";

class CitySelectorSearchStrip extends React.PureComponent {
	static propTypes = {
		searchLocation: PropTypes.string.isRequired,
		onCityChange: PropTypes.func,
		shallNotTransit: PropTypes.bool,
		host: PropTypes.string.isRequired,
	};

	static defaultProps = {
		host: UrlUtils.getBaseHost(),
	};

	static contextType = CookiesContext;

	onCitySelected = nextCityCode => {
		const { onCityChange } = this.props;
		const cookies = this.context;
		if (onCityChange) {
			onCityChange({ cityCode: nextCityCode, cookies });
		}
	};

	onSearchClick = () => {
		if (this.onSubmit) {
			this.onSubmit();
		}
	};

	registerOnSubmit = onSubmit => {
		this.onSubmit = onSubmit;
	};

	render() {
		const { host, searchLocation, shallNotTransit, lang, location, query } = this.props;
		return (
			<CookiesContext.Consumer>
				{ cookies => {
					return <div className='city-selector-search-strip'>
						<Conditional if={!isWhitelabel({ host })}>
							<CitySelector
								onCitySelected={this.onCitySelected}
								shallNotTransit={shallNotTransit}
								lang={lang}
								location={location}
							/>
						</Conditional>
						<SearchBox
							registerOnSubmit={this.registerOnSubmit}
							searchLocation={searchLocation}
							location={location}
							query={query}
						/>
						<div className='search-button' onClick={this.onSearchClick}>
							<LSpan>{strings.SEARCH_BAR.CTA}</LSpan>
						</div>
					</div>
					}

				}
			</CookiesContext.Consumer>
		);
	}
}

export default (CitySelectorSearchStrip);
