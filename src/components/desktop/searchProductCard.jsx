import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { truncateWithEllipsis } from 'Utils/gen';
import { getImgixImageUrl } from 'Utils/imageUtils';
import Price from '../common/price';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';

const SearchProductCard = ({
	cityName,
	clickUrl,
	clickEvent,
	name,
	imageURL,
	className,
	listingPrice,
	category,
	neighbourhood,
}) => {
	let unavailable = true;
	if (listingPrice) {
		unavailable = false;
	}
	const finalPrice = unavailable ? '' : listingPrice.get('finalPrice');
	const originalPrice = unavailable ? '' : listingPrice.get('originalPrice');
	const otherPricesExist = unavailable
		? ''
		: listingPrice.get('otherPricesExist');
	const currencyCode = unavailable ? '' : listingPrice.get('currencyCode');
	return (
		<Link
			className='block'
			href={clickUrl}
			rel='noreferrer noopener'
			target='_blank'
			onClick={clickEvent}
		>
			<a className='block'>
				<div
					className={`search-product-card-wrapper ${className || ''}`}
				>
					<div className='product-card'>
						<div className='product-image-wrapper'>
							<img
								className='product-image'
								alt={name}
								src={getImgixImageUrl(imageURL)}
							/>
						</div>
						<div className='product-content-wrapper'>
							<div className='product-content-left'>
								{category.get('name') ? (
									<div className='category-name'>
										<span>{category.get('name')}</span>
									</div>
								) : (
									''
								)}
								<h5
									className={`product-title ${
										unavailable ? 'unavailable' : ''
									}`}
								>
									{truncateWithEllipsis({
										text: name,
										limit: 54,
									})}
								</h5>
								{unavailable ? (
									<LSpan className='product-unavailable'>
										{strings.CMN_UNAVAILABLE}
									</LSpan>
								) : (
									''
								)}
							</div>
							<div className='product-content-right'>
								{otherPricesExist ? (
									<div className='product-from-text'>
										<LSpan>{strings.CMN_FROM}</LSpan>
									</div>
								) : null}
								{originalPrice > finalPrice ? (
									<Price
										className='original-price'
										currencyCode={currencyCode}
										amount={
											originalPrice > finalPrice
												? originalPrice
												: null
										}
									/>
								) : null}
								<Price
									className='final-price'
									currencyCode={currencyCode}
									amount={finalPrice}
								/>
							</div>
						</div>
						<div className='product-detail'>
							<div className='product-detail-left'>
								{neighbourhood ? (
									<div className='product-neighbourhood'>
										<span>{neighbourhood}</span>
									</div>
								) : (
									''
								)}
							</div>
							<div className='product-detail-right'>
								{cityName && cityName !== neighbourhood ? (
									<div className='product-city'>
										<span>{cityName}</span>
									</div>
								) : (
									''
								)}
							</div>
						</div>
					</div>
				</div>
			</a>
		</Link>
	);
};

SearchProductCard.propTypes = {
	className: PropTypes.string,
	cityName: PropTypes.string,
	category: PropTypes.object,
	neighbourhood: PropTypes.string,
	name: PropTypes.string.isRequired,
	imageURL: PropTypes.string.isRequired,
	clickUrl: PropTypes.string.isRequired,
	listingPrice: PropTypes.object,
	clickEvent: PropTypes.func,
};

export default SearchProductCard;
