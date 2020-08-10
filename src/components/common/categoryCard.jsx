import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { getImgixCategoryCardImageUrl } from 'Utils/imageUtils';

const CategoryCard = ({
	clickUrl,
	clickTarget,
	className,
	cityName,
	imageURL,
	title,
	clickEvent,
}) => (
	<Link
		className='category-card-link-wrapper block'
		href={clickUrl}
		target={clickTarget}
		rel='noopener noreferrer'
		onClick={clickEvent}
	>
		<a className='category-card-link-wrapper block'>
			<div
				className={`category-card-wrapper ${className || ''} ${
					cityName ? '' : 'no-city-name'
				}`}
			>
				<div className='category-card'>
					<div
						className='category-image'
						style={{
							backgroundImage: `url(${getImgixCategoryCardImageUrl(
								imageURL,
							)})`,
						}}
					/>
					<div className='category-content-wrapper'>
						<div className='category-title'>
							<span>{title}</span>
						</div>
						{cityName ? (
							<div className='category-cityName'>
								<span>{cityName}</span>
							</div>
						) : (
							''
						)}
					</div>
				</div>
			</div>
		</a>
	</Link>
);

CategoryCard.propTypes = {
	title: PropTypes.string.isRequired,
	imageURL: PropTypes.string.isRequired,
	className: PropTypes.string,
	cityName: PropTypes.string,
	clickUrl: PropTypes.string,
	clickTarget: PropTypes.oneOf(['_blank', '_self']),
	clickEvent: PropTypes.func,
};

export default CategoryCard;
