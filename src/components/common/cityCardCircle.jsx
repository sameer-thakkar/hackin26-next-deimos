import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';

import { getImgixCompressedImageUrl } from 'Utils/imageUtils';

const CityCardCircle = props => (
	<Link
		prefetch={false}
		className='category-card-circle-link-wrapper'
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

CityCardCircle.propTypes = {
	city: PropTypes.object,
	className: PropTypes.string,
	clickUrl: PropTypes.string,
};

export default CityCardCircle;
