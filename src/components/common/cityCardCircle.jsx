import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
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
								props.city.get('imageURL'),
							)})`,
						}}
					/>
					<div className='city-content-wrapper'>
						<div className='city-title'>
							<span>{props.city.get('displayName')}</span>
						</div>
					</div>
				</div>
			</div>
		</a>
	</Link>
);

CityCardCircle.propTypes = {
	city: PropTypes.object.isRequired,
	className: PropTypes.string,
	clickUrl: PropTypes.string,
};

export default CityCardCircle;
