import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import Link from 'next/link';
import { getWebPathString } from 'Utils/urlUtils';
import Image from 'Components/core/common/lazyImage';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';
import { getBaseUrl } from 'Utils/urlUtils';

const getCanonicalUrl = () => `${getBaseUrl()}`;

class CitiesPage extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		discoverableCityCodes: PropTypes.object,
		params: PropTypes.object,
	};

	getDiscoverableCitiesListHTML = () => {
		const { citiesMap, discoverableCityCodes, params } = this.props;
		const { lang } = params;
		return discoverableCityCodes.map((cityCode, index) => {
			const city = citiesMap.get(cityCode);
			const displayName = city.get('displayName');
			return (
				<Link
					key={index}
					as={`${lang ? `/${lang}` : ''}/cities/${getWebPathString(
						cityCode,
					)}`}
					href={`${lang ? `/[lang]` : ''}/cities/[city]`}
				>
					<a>
						<div
							className='one-item'
							onClick={this.props.onCloseClick}
						>
							<div className='city-background'>
								<Image
									url={city.get('imageURL')}
									width={200}
									height={120}
									alt={displayName}
								/>
								<div className='black-overlay' />
								<div className='city-info'>
									<div className='name'>
										<span>{displayName}</span>
									</div>
								</div>
							</div>
						</div>
					</a>
				</Link>
			);
		});
	};

	render() {
		return (
			<>
				<HelmetUtilities canonicalUrl={getCanonicalUrl()} />
				<div className='cities-grid-wrapper'>
					{this.getDiscoverableCitiesListHTML()}
				</div>
			</>
		);
	}
}

CitiesPage.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	onCloseClick: PropTypes.func.isRequired,
	citiesMap: PropTypes.object.isRequired,
	discoverableCityCodes: PropTypes.object.isRequired,
	currentCityCode: PropTypes.string,
	params: PropTypes.object,
};

const mapStateToProps = (state, ownProps) => ({
	citiesMap: state.getIn(['city', 'citiesMap']),
	discoverableCityCodes: state.getIn(['city', 'discoverableCityCodes']),
	params: ownProps.router.query,
});

export default withRouter(connect(mapStateToProps, null)(CitiesPage));
