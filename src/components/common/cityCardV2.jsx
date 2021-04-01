import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import LazyImage from './lazyImage';

/*
 * City card component throughout the app
 */

class CityCard extends React.PureComponent {
	static propTypes = {
		city: PropTypes.object.isRequired,
		className: PropTypes.string,
		clickUrl: PropTypes.string,
		pageHref: PropTypes.string,
	};

	getCityCard() {
		const { city, clickUrl, className, pageHref } = this.props;
		if (!city) return null;
		const {
			imageURL,
			displayName,
			country: { displayName: countryDisplayName },
		} = city;
		return (
			<Link prefetch={false} as={clickUrl} href={pageHref} passHref>
				<a className='city-card-link-wrapper block'>
					<div className={`city-card-v2-wrapper ${className || ''}`}>
						<div className='city-card'>
							<div className='city-image-wrapper'>
								<LazyImage
									className='city-image'
									url={imageURL}
									width={180}
									height={180}
									alt={displayName}
									render={false}
								/>
							</div>
							<div className='city-bottom-wrapper'>
								<div className='city-title'>
									<span>{displayName}</span>
								</div>
								<div className='city-tag-line'>
									<span>{countryDisplayName}</span>
								</div>
							</div>
						</div>
					</div>
				</a>
			</Link>
		);
	}

	render() {
		return this.getCityCard();
	}
}

export default CityCard;
