import React from 'react';
import Link from 'next/link';

import { getImgixCompressedImageUrl } from 'Utils/imageUtils';

type Props = {
    city?: any;
    className?: string;
    clickUrl?: string;
};

const CityCardCircle =(props: Props) => (
	<Link
		prefetch={false}
		className='category-card-circle-link-wrapper'
// @ts-expect-error TS(2322): Type 'string | undefined' is not assignable to typ... Remove this comment to see the full error message
		href={props.clickUrl}
	>
		<a className='category-card-circle-link-wrapper'>
			<div
				className={`city-card-circle-wrapper ${props.className || ''}`}
			>
				<div className='city-card'>
					<div
						className='city-image'
						style={{
							backgroundImage: `url(${getImgixCompressedImageUrl(
								props.city?.imageURL,
							)})`,
						}}
					/>
					<div className='city-content-wrapper'>
						<div className='city-title'>
							<span>{props.city?.displayName}</span>
						</div>
					</div>
				</div>
			</div>
		</a>
	</Link>
);

export default CityCardCircle;
