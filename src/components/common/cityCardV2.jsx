import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import LazyImage from '../core/common/lazyImage';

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
		const { imageURL, displayName, tagLine } = city;
		return (
			<Link prefetch={false} as={clickUrl} href={pageHref}>
				<a className='city-card-link-wrapper block'>
					<div className={`city-card-v2-wrapper ${className || ''}`}>
						<div className='city-card'>
							<div className='city-image-wrapper'>
								<LazyImage
									className='city-image'
									url={imageURL}
									width={275}
									height={324}
									alt={displayName}
									render={false}
								/>
							</div>
							<div className='city-bottom-wrapper'>
								<div className='bottom-triangle' />
								<div className='city-info-wrapper'>
									<div className='city-title'>
										<span>{displayName}</span>
									</div>
									<div className='city-tag-line'>
										<span>{tagLine}</span>
									</div>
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
