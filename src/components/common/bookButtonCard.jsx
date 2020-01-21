import React from 'react';
import PropTypes from 'prop-types';
import { Cookies, withCookies } from 'react-cookie';
import ProductUtils from 'Utils/productUtils';
import Gen from 'Utils/gen';
import ContentBookButton from '../desktop/contentBookButton';
import EmbedSvg from '../core/common/embedSVG';
import BestPriceGuaranteed from '../desktop/bestPriceGuaranteed';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';
import Conditional from '../core/common/conditional';
import { showCashbackInfoSection } from 'Utils/hostUtils';

class BookButtonCard extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
	};

	getBasicPriceWrapper() {
		const { product } = this.props;
		const { currency, listingPrice } = product;
		const {
			finalPrice,
			originalPrice,
			bestDiscount,
			otherPricesExist,
		} = listingPrice;
		return (
			<div className='basic-price-wrapper'>
				<Conditional if={otherPricesExist}>
					<div className='from-text'>
						<LSpan>{strings.CMN_FROM}</LSpan>
					</div>
				</Conditional>
				<div className='listing-price'>
					<div className='final-price-text'>
						{Gen.formatPrice(finalPrice, currency)}
					</div>
					<Conditional if={originalPrice > finalPrice}>
						<div className='original-price-text'>
							Original Price:{' '}
							{Gen.formatPrice(originalPrice, currency)}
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
		);
	}

	isProductAvailable() {
		const {
			product: { listingPrice },
		} = this.props;
		return Boolean(listingPrice);
	}

	productSvg = require('../../../static/svg/product.svg');

	render() {
		const { product, cookies, host } = this.props;
		const { callToAction: cta } = product;
		const isInventoryAvailable = this.isProductAvailable();

		const cashbackText = ProductUtils.getCashbackString(product);

		/* eslint-disable max-len */
		return (
			<div className='product-main-book-now-card'>
				<div className='best-price-guaranteed-container'>
					<BestPriceGuaranteed />
				</div>
				<div className='booker-bottom-wrapper'>
					<Conditional if={isInventoryAvailable}>
						{this.getBasicPriceWrapper()}
					</Conditional>
					<Conditional if={isInventoryAvailable}>
						<div className='cta'>
							<Conditional if={cta}>
								<span className='cta'>{cta}</span>
							</Conditional>
						</div>
					</Conditional>

					{/* its a container component. gets its own props */}
					<ContentBookButton />
				</div>
				<Conditional
					if={cashbackText && showCashbackInfoSection(cookies, host)}
				>
					<div className='cashback-info-section'>
						<span>
							<EmbedSvg
								path={this.productSvg}
								symbolID='wallet'
							/>
							{cashbackText}
						</span>
					</div>
				</Conditional>
			</div>
		);
		/* eslint-enable max-len */
	}
}

export default withCookies(BookButtonCard);
