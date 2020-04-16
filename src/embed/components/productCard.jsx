import React from 'react';
import PropTypes from 'prop-types';
import ImageUtils from 'Utils/imageUtils';
import { strings } from 'Constants/strings';
import EmbedSVG from 'Components/core/common/embedSVG';

const ProductCard = props => {
	const { linkTo, tourGroup, currency, svg } = props;
	const { localSymbol, precision } = currency || {};
	const {
		name: productDisplayName,
		imageUrl,
		primaryCategory,
		averageRating,
		reviewCount,
		listingPrice,
		callToAction,
	} = tourGroup;
	const { displayName: categoryDisplayName } = primaryCategory;
	const { originalPrice, finalPrice, bestDiscount } = listingPrice || {};
	return (
		<a
			className='block product-card-wrapper'
			href={linkTo}
			target='_blank'
			rel='noopener noreferrer'
		>
			<div className='product-card-content'>
				<div
					className='image-container'
					style={{
						backgroundImage: `url(${ImageUtils.getImgixImageUrlFixed(
							imageUrl,
							370,
							180,
						)})`,
					}}
				/>
				<div className='content-container'>
					<p className='category-display-name'>
						{categoryDisplayName}
					</p>
					<p className='product-display-name'>{productDisplayName}</p>
					<div className='product-rating-wrapper'>
						<div
							className={`rating ${
								averageRating ? '' : 'rating-round'
							}`}
						>
							{averageRating ? (
								<p className='rating-text'>
									{averageRating.toFixed(1)}
								</p>
							) : null}
							<svg
								className='star-svg'
								xmlns='http://www.w3.org/2000/svg'
								version='1.1'
								viewBox='0 0 475.075 475.075'
							>
								<path
									d='M475.075,186.573c0-7.043-5.328-11.42-15.992-13.135L315.766,152.6L251.529,22.694c-3.614-7.804-8.281-11.704-13.99-11.704
						c-5.708,0-10.372,3.9-13.989,11.704L159.31,152.6L15.986,173.438C5.33,175.153,0,179.53,0,186.573c0,3.999,2.38,8.567,7.139,13.706
						l103.924,101.068L86.51,444.096c-0.381,2.666-0.57,4.575-0.57,5.712c0,3.997,0.998,7.374,2.996,10.136
						c1.997,2.766,4.993,4.142,8.992,4.142c3.428,0,7.233-1.137,11.42-3.423l128.188-67.386l128.197,67.386
						c4.004,2.286,7.81,3.423,11.416,3.423c3.819,0,6.715-1.376,8.713-4.142c1.992-2.758,2.991-6.139,2.991-10.136
						c0-2.471-0.096-4.374-0.287-5.712l-24.555-142.749l103.637-101.068C472.604,195.33,475.075,190.76,475.075,186.573z'
								/>
							</svg>
						</div>
						<p className='rating-count'>
							{averageRating
								? strings.formatString(
										strings.PC_PREVIEW_COUNT,
										reviewCount,
								  )
								: strings.CMN_NEWLY_ARRIVED}
						</p>
					</div>
					{listingPrice ? (
						<div className='product-details-wrapper'>
							<div className='extra-details'>
								<p className='price-cut'>
									{originalPrice > finalPrice
										? `${localSymbol}${window
												.parseFloat(originalPrice)
												.toFixed(precision || 2)}`
										: ''}
								</p>
							</div>
							<div className='main-details'>
								<div className='cta'>
									<EmbedSVG
										className='cta-svg'
										path={svg}
										symbolID={
											bestDiscount
												? 'discount'
												: 'notifications-icon'
										}
									/>{' '}
									:
									<p className='cta-text'>
										{bestDiscount >= 3
											? strings.formatString(
													strings.BBC_BEST_DISCOUNT,
													bestDiscount,
											  )
											: callToAction}
									</p>
									<p className='price'>
										{localSymbol}
										{window
											.parseFloat(finalPrice)
											.toFixed(precision || 2)}
									</p>
								</div>
								<p className='price'>
									{localSymbol}
									{window
										.parseFloat(finalPrice)
										.toFixed(precision || 2)}
								</p>
							</div>
						</div>
					) : null}
				</div>
			</div>
		</a>
	);
};

ProductCard.propTypes = {
	linkTo: PropTypes.string.isRequired,
	tourGroup: PropTypes.object.isRequired,
	currency: PropTypes.object,
	city: PropTypes.object.isRequired,
	svg: PropTypes.node,
};

export default ProductCard;
