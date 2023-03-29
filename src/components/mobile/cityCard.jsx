import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';

import Image from 'Components/common/image';

/**
 * City card component throughout the app
 */

const CityCard = ({ clickUrl, className, city }) => (
	<Link className='category-card-link-wrapper block' href={clickUrl}>
		<a className='category-card-link-wrapper block'>
			<div className={`city-card-wrapper ${className || ''}`}>
				<div className='city-card'>
					<Image
						className='city-image'
						src={city?.imageURL}
						width={60}
						height={60}
						alt={city?.displayName}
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
