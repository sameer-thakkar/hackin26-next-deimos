import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import LazyImage from 'Components/common/lazyImage';

/**
 * City card component throughout the app
 */

const CityCard = ({ clickUrl, className, city }) => (
	<Link className='category-card-link-wrapper block' href={clickUrl}>
		<a className='category-card-link-wrapper block'>
			<div className={`city-card-wrapper ${className || ''}`}>
				<div className='city-card'>
					<LazyImage
						className='city-image'
						url={city?.imageURL}
						width={60}
						height={60}
						alt={city?.displayName}
						render={false}
					/>
					<div className='city-content-wrapper'>
						<div className='city-title'>
							<span>{city?.displayName}</span>
						</div>
						<div className='city-tag-line'>
							<span>{city?.tagLine}</span>
						</div>
					</div>
				</div>
			</div>
		</a>
	</Link>
);

CityCard.propTypes = {
	city: PropTypes.object,
	className: PropTypes.string,
	clickUrl: PropTypes.string,
};

export default CityCard;
