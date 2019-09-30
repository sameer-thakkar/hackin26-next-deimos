import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import ImageUtils from 'Utils/imageUtils';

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
		to={clickUrl}
		target={clickTarget}
		rel='noopener noreferrer'
		onClick={clickEvent}
	>
		<div
			className={`category-card-wrapper ${className || ''} ${
				cityName ? '' : 'no-city-name'
			}`}
		>
			<div className='category-card'>
				<div
					className='category-image'
					style={{
						backgroundImage: `url(${ImageUtils.getImgixCategoryCardImageUrl(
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
