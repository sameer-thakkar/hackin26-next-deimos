import React, { memo, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import Button from '@headout/aer/src/atoms/Button';

import LP from 'Components/common/localizedTags/localizedParagraph';
import Price from 'Components/common/price';

import { getDiscountedPrice } from 'Utils/crossSell/baseUtils';
import type { MCrossSellRecommendations } from 'Utils/crossSell/types';
import { getCurrencySymbol } from 'Utils/currencyUtils';
import { getCurrenciesMap, getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import { BottomBarWrapper } from './styles';

const useDelayedEntering = (isEntering: boolean, delay: number = 300) => {
	const [delayedIsEntering, setDelayedIsEntering] = useState(false);

	useEffect(() => {
		if (isEntering) {
			const timer = setTimeout(() => {
				setDelayedIsEntering(true);
			}, delay);

			return () => clearTimeout(timer);
		} else {
			setDelayedIsEntering(false);
		}
	}, [isEntering, delay]);

	return delayedIsEntering;
};

interface IProductSheetBottomBar {
	onSelectClick: () => void;
	listingPrice: MCrossSellRecommendations.IListingPrice;
	isEntering: boolean;
}

const ProductSheetBottomBar: React.FC<IProductSheetBottomBar> = memo(props => {
	const { onSelectClick, listingPrice, isEntering } = props;
	const { finalPrice, currencyCode } = listingPrice;

	const delayedIsEntering = useDelayedEntering(isEntering);
	const lang = useSelector(state => getCurrentLanguageCode(state));

	const currenciesMap = useSelector(state => getCurrenciesMap(state));
	const currencySymbol = getCurrencySymbol(
		currenciesMap[currencyCode],
		lang,
		false,
	);

	return (
		<BottomBarWrapper $isEntering={delayedIsEntering}>
			<div className='select-sheet-bottom-bar-wrapper'>
				<div className='price-block'>
					<div className='from-text'>
						{strings.FROM}{' '}
						<span className='total-price-text'>
							{currencySymbol} {finalPrice}
						</span>
					</div>
					<div className='price-text'>
						{currencySymbol} {getDiscountedPrice(finalPrice)}
					</div>
				</div>
				<div className='select-btn-container'>
					<Button
						size='medium'
						color='purps'
						variant='primary'
						aria-label={strings.COMBO_UPSELL.CTA.SELECT_PRODUCT}
						onClick={onSelectClick}
						text={strings.RECOMMENDATIONS_PAGE.SELECT}
						className='select-cta'
					/>
				</div>
			</div>
		</BottomBarWrapper>
	);
});

interface IPaxSheetBottomBar {
	onAddClick: () => void;
	totalPayable: number | null;
	isEntering: boolean;
	listingPrice: MCrossSellRecommendations.IListingPrice;
}

const PaxSheetBottomBar: React.FC<IPaxSheetBottomBar> = memo(props => {
	const { onAddClick, totalPayable, isEntering, listingPrice } = props;
	const { currencyCode } = listingPrice ?? {};

	const delayedIsEntering = useDelayedEntering(isEntering);

	return (
		<BottomBarWrapper $isEntering={delayedIsEntering}>
			<div className='pax-sheet-bottom-bar-wrapper'>
				<div className='total-payable'>
					<LP className='total-payable-text'>
						{strings.CP_TOTAL_PAYABLE}
					</LP>
					<Price
						className='price-text'
						currencyCode={currencyCode}
						amount={getDiscountedPrice(totalPayable as number)}
					/>
				</div>
				<div className='add-btn-container'>
					<Button
						size='medium'
						color='purps'
						variant='primary'
						aria-label='Add to order'
						onClick={onAddClick}
						text='Add to order'
						className='select-cta'
					/>
				</div>
			</div>
		</BottomBarWrapper>
	);
});

ProductSheetBottomBar.displayName = 'ProductSheetBottomBar';
PaxSheetBottomBar.displayName = 'PaxSheetBottomBar';

export { PaxSheetBottomBar, ProductSheetBottomBar };
