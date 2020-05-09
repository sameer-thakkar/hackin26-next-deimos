/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import Conditional from 'Components/core/common/conditional';
import { Image } from '@headout/aer';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSVG from 'Components/core/common/embedSVG';
import ProductPageSVG from 'Static/svg/product-page.svg';

/* Utilities */
import ImageUtils from 'Utils/imageUtils';
import {
	priceWithCurrencySymbol,
	payableCredits,
} from 'Utils/purchaseAndGiftCreditsUtils';

/* Constants */
import { PURCHASE_AND_GIFT_CREDITS_GIFS, SLAB_TAB } from 'Constants/constants';
import { strings } from 'Constants/strings';
import PlatformUtils from 'Utils/platformUtils';

const SlabTab = ({
	denomination = 0,
	discountPercent = 0,
	slabType,
	booster,
	handleSlabClick,
	isSelected,
	discountTextColor,
	discountContainerColor,
	slabWidth,
	currencySymbol,
	currencyPrecision,
}) => {
	return (
		<div
			className={`slab-tab-container ${isSelected ? 'selected' : ''}`}
			onClick={handleSlabClick}
			style={{ width: slabWidth }}
		>
			<Conditional if={booster}>
				<div className='booster-container'>
					<Image
						src={ImageUtils.getImgixUrl({
							url: PURCHASE_AND_GIFT_CREDITS_GIFS.FIRE,
						})}
					/>
					<LSpan className='booster-text'>
						{
							strings.PURCHASE_AND_GIFT_CREDITS.SLAB_TABS
								.BOOSTER_TEXT
						}
					</LSpan>
				</div>
			</Conditional>
			<Conditional if={slabType === SLAB_TAB.FIXED}>
				<LSpan className='price'>
					{strings.formatString(
						strings.PURCHASE_AND_GIFT_CREDITS.SLAB_TABS.PRICE_GET,
						priceWithCurrencySymbol(currencySymbol, denomination),
					)}
				</LSpan>
			</Conditional>
			<Conditional if={slabType === SLAB_TAB.FIXED}>
				<LSpan className='price'>
					{strings.formatString(
						strings.PURCHASE_AND_GIFT_CREDITS.SLAB_TABS.PRICE_PAY,
						priceWithCurrencySymbol(
							currencySymbol,
							payableCredits(
								discountPercent,
								denomination,
								currencyPrecision,
							),
						),
					)}
				</LSpan>
			</Conditional>
			<Conditional if={slabType === SLAB_TAB.CUSTOM}>
				<LSpan className='price choose-amount-text'>
					{strings.PURCHASE_AND_GIFT_CREDITS.SLAB_TABS.SELECT_AMOUNT}
				</LSpan>
			</Conditional>
			<div
				className='discount-container'
				style={{ background: discountContainerColor }}
			>
				<LSpan
					className='discount-text'
					style={{ color: discountTextColor }}
				>
					{slabType === SLAB_TAB.CUSTOM
						? strings.PURCHASE_AND_GIFT_CREDITS.SLAB_TABS
								.DISCOUNT_CUSTOM
						: strings.formatString(
								strings.PURCHASE_AND_GIFT_CREDITS.SLAB_TABS
									.DISCOUNT_FIXED,
								discountPercent,
						  )}
				</LSpan>
			</div>
			<Conditional if={isSelected}>
				<div className='tick-mark-container'>
					<EmbedSVG
						className='icon-svg'
						path={ProductPageSVG}
						symbolID={
							PlatformUtils.isDesktop()
								? 'red-tick-big'
								: 'red-tick'
						}
					/>
				</div>
			</Conditional>
		</div>
	);
};

SlabTab.propTypes = {
	denomination: PropTypes.number,
	discountPercent: PropTypes.number,
	slabType: PropTypes.string,
	booster: PropTypes.bool,
	handleClick: PropTypes.func,
	isSelected: PropTypes.bool,
	slabWidth: PropTypes.string,
	discountTextColor: PropTypes.string,
	discountContainerColor: PropTypes.string,
	currencySymbol: PropTypes.string,
	currencyPrecision: PropTypes.number,
};

export default SlabTab;
