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
// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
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

export default CityCard;
