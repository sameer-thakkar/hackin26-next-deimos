import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { truncateWithEllipsis } from 'Utils/gen';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import Price from '../common/price';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

const SearchProductCard = ({
	listingPrice,
	category,
	clickUrl,
	clickEvent,
	className,
	imageURL,
	name,
	neighbourhood,
	cityName,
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
			prefetch={false}
			className='block'
			href={clickUrl}
			onClick={clickEvent}
		>
			<a className='block'>
				<div
					className={`search-product-card-wrapper ${className || ''}`}
				>
					<div className='product-card'>
						<div className='product-image-wrapper'>
							<div
								className='product-image'
								style={{
									backgroundImage: `url(${getImgixImageUrlFixed(
										imageURL,
										300,
										300,
									)})`,
								}}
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
									<p className='product-unavailable'>
										<LSpan>
											`{strings.CMN_UNAVAILABLE}{' '}
											{strings.CMN_NOW}`
										</LSpan>
									</p>
								) : (
									''
								)}
							</div>
							<div className='product-content-right clearfix'>
								{otherPricesExist ? (
									<div className='product-from-text'>
										<LSpan>{strings.CMN_FROM}</LSpan>
									</div>
								) : null}
								<Price
									className='original-price'
									currencyCode={currencyCode}
									amount={
										originalPrice > finalPrice
											? originalPrice
											: null
									}
								/>
								<Price
									className='final-price'
									currencyCode={currencyCode}
									amount={finalPrice}
								/>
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
