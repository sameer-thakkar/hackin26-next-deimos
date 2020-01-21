import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Link } from 'react-router';
import UrlUtils from 'Utils/urlUtils';
import Image from 'Components/core/common/lazyImage';

class CitiesPage extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		discoverableCityCodes: PropTypes.object,
	};

	getDiscoverableCitiesListHTML = () => {
		const { citiesMap } = this.props;
		const { discoverableCityCodes } = this.props;
		return discoverableCityCodes.map((cityCode, index) => {
			const city = citiesMap.get(cityCode);
			const displayName = city.get('displayName');
			return (
				<Link
					key={index}
					to={`/cities/${UrlUtils.getWebPathString(cityCode)}`}
				>
					<div className='one-item' onClick={this.props.onCloseClick}>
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
				</Link>
			);
		});
	};

	render() {
		return (
			<div className='cities-grid-wrapper'>
				{this.getDiscoverableCitiesListHTML()}
			</div>
		);
	}
}

CitiesPage.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	onCloseClick: PropTypes.func.isRequired,
	citiesMap: PropTypes.object.isRequired,
	discoverableCityCodes: PropTypes.object.isRequired,
	currentCityCode: PropTypes.string,
};

const mapStateToProps = state => ({
	citiesMap: state.getIn(['city', 'citiesMap']),
	discoverableCityCodes: state.getIn(['city', 'discoverableCityCodes']),
});

export default connect(
	mapStateToProps,
	null,
)(CitiesPage);
