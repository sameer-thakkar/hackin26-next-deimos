import React from 'react';
import Link from 'next/link';

import Image from 'Components/common/image';

type Props = {
	city?: any;
	className?: string;
	clickUrl?: string;
};

/**
 * City card component throughout the app
 */

const CityCard = ({ clickUrl, className, city }: Props) => (
	<Link
		className='category-card-link-wrapper block'
		// @ts-expect-error
		href={clickUrl}
	>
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
	</Link>
);

export default CityCard;
