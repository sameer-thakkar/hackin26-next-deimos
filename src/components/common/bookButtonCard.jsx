import React from 'react';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import { getCashbackString } from 'Utils/productUtils';
import { formatPrice } from 'Utils/gen';
import ContentBookButton from '../desktop/contentBookButton';
import EmbedSvg from './embedSVG';
import BestPriceGuaranteed from '../desktop/bestPriceGuaranteed';
import { strings } from 'Constants/strings';
import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';
import { getDomainConfig } from 'Utils/stateUtils';
import { isNormalUser } from 'Utils/userUtils';
import ProductSvg from 'Static/svg/product.svg';

const BookButtonCard = ({ product, cookies, showCashbackInfo }) => {
	const { currency, listingPrice, callToAction: cta } = product;
	const { finalPrice, originalPrice, bestDiscount, otherPricesExist } =
		listingPrice || {};
	const isInventoryAvailable = Boolean(listingPrice);
	const cashbackText = getCashbackString(product);

	return (
		<div className='product-main-book-now-card'>
			<div className='best-price-guaranteed-container'>
				<BestPriceGuaranteed />
			</div>
			<div className='booker-bottom-wrapper'>
				<Conditional if={isInventoryAvailable}>
					<div className='basic-price-wrapper'>
						<Conditional if={otherPricesExist}>
							<div className='from-text'>
								<LSpan>{strings.CMN_FROM}</LSpan>
							</div>
						</Conditional>
						<div className='listing-price'>
							<div className='final-price-text'>
								{formatPrice(finalPrice, currency)}
							</div>
							<Conditional if={originalPrice > finalPrice}>
								<div className='original-price-text'>
									Original Price:{' '}
									{formatPrice(originalPrice, currency)}
								</div>
							</Conditional>
						</div>
						<Conditional if={bestDiscount >= 3}>
							<div className='listing-cta'>
								You save up to
								<span className='discount-percentage'>
									{`${bestDiscount}%`}
								</span>
							</div>
						</Conditional>
					</div>
				</Conditional>
				<Conditional if={isInventoryAvailable}>
					<div className='cta'>
						<Conditional if={cta}>
							<span className='cta'>{cta}</span>
						</Conditional>
					</div>
				</Conditional>
				<ContentBookButton />
			</div>
			<Conditional
				if={cashbackText && isNormalUser(cookies) && showCashbackInfo}
			>
				<div className='cashback-info-section'>
					<span>
						<EmbedSvg path={ProductSvg} symbolID='wallet' />
						{cashbackText}
					</span>
				</div>
			</Conditional>
		</div>
	);
};

BookButtonCard.propTypes = {
	product: PropTypes.object.isRequired,
	cookies: PropTypes.object.isRequired,
	host: PropTypes.string.isRequired,
	showCashbackInfo: PropTypes.bool.isRequired,
};

const mapStateToProps = state => ({
	showCashbackInfo: getDomainConfig(state, ['showCashbackInfo']),
});

export default withCookies(connect(mapStateToProps, null)(BookButtonCard));
