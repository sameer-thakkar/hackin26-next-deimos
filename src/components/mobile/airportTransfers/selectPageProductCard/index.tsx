import { useEffect, useState } from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';

import Button from '@headout/aer/src/atoms/Button';

import { AirportTransferFeaturesList } from 'Components/common/airportTransfers/featuresList';
import {
	BestValueBooster,
	MoreDetailsButton,
	StyledPrice,
} from 'Components/common/airportTransfers/selectPage/styles';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import { PriceWrapper } from 'Components/desktop/airportTransfersSelectPage/productCard/style';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import {
	ArrowIcon,
	SnowflakeIcon,
} from 'Assets/svg/airportTransfers/productCard';
import { ClockSVGMobile } from 'Assets/svg/airportTransfers/search';
import CashbackCoin from 'Assets/svg/cashbackCoin';
import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { StarFullSvg } from 'Assets/svg/star';
import { TickMarkSvg } from 'Assets/svg/tickMark';

import { usePushToCheckout } from 'Hooks/airportTransfers/usePushToCheckout';
import { TAirportTransfersFetchQuotesResponse } from 'Utils/airportTransfers/types';
import { trackEvent } from 'Utils/analytics';
import { getCurrencyLocalSymbolByCode } from 'Utils/currencyUtils';
import { getRandomNumberBetween } from 'Utils/gen';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { MWEB_BOTTOM_SHEET_HEIGHT_PERCENT } from 'Constants/airportTransfers';
import { SELECT_PAGE } from 'Constants/analytics';

import SedanSvg from 'Static/svg/desktop/airportTransfers/sedan-mobile.svg';

import {
	PAXInfo,
	PricingSection,
	StyledCashback,
	StyledContentContainer,
	StyledFeatures,
	StyledImageContainer,
	StyledProductCardContainer,
	StyledRatingSection,
	StyledSeparator,
	StyledTitleAndRating,
} from './styles';

const DESCRIPTORS = [
	{
		icon: <SnowflakeIcon className='snowflake' />,
		text: 'Air Conditioned',
	},
	{
		icon: <TickMarkSvg />,
		text: 'English Speaking Driver',
	},
	{
		icon: <ClockSVGMobile />,
		text: 'Free 1 Hr Waiting time',
	},
];

export const SelectPageProductCardMobile = ({
	quote,
	index,
}: {
	quote: TAirportTransfersFetchQuotesResponse['quotes'][number];
	index: number;
}) => {
	const [isInfoSheetOpen, setIsInfoSheetOpen] = useState(false);

	const { price, vehicle, priceCurrency, quoteId } = quote;

	const currencySymbol =
		useSelector<RootStateOrAny, string>(state =>
			getCurrencyLocalSymbolByCode(state, priceCurrency),
		) ?? priceCurrency;

	const vehicleCategoryReadableName = vehicle.vehicleCategory
		.split('_')
		.map(word => capitalizeFirstLetter(word))
		.join(' ');

	const pushToCheckout = usePushToCheckout({
		quoteId,
		index,
	});

	useEffect(() => {
		if (isInfoSheetOpen) {
			trackEvent({
				eventName: 'Select Page Drawer Open',
				'Drawer Type': 'More Details',
			});
		}
	}, [isInfoSheetOpen]);

	const handleSelectButtonClick = () => {
		pushToCheckout();

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			'CTA Type': 'Proceed',
			'Drawer Type': 'More Details',
		});
	};

	const showBestValueBooster = index === 0;

	return (
		<StyledProductCardContainer>
			<StyledImageContainer>
				<Conditional if={showBestValueBooster}>
					<BestValueBooster>
						<LightningSvg />
						Best Value
					</BestValueBooster>
				</Conditional>

				{vehicle.vehicleImageUrl ? (
					<Image
						src={vehicle.vehicleImageUrl}
						alt='sedan'
						layout='fill'
					/>
				) : (
					<Image src={SedanSvg} alt='sedan' layout='fill' />
				)}
			</StyledImageContainer>

			<StyledContentContainer>
				<StyledTitleAndRating>
					<div className='title'>{vehicleCategoryReadableName}</div>

					<StyledRatingSection>
						<span className='rating-number'>4.7</span>
						<StarFullSvg />
						<span className='reviews-count'>(2.8k)</span>
					</StyledRatingSection>
				</StyledTitleAndRating>

				<PAXInfo>
					<div>
						{vehicle.paxCapacity.GENERAL} Adult
						{vehicle.paxCapacity.GENERAL > 1 ? 's' : ''}
					</div>

					<div>&#183;</div>

					<div>
						{vehicle.luggageCapacity} Luggage Piece
						{vehicle.luggageCapacity > 1 ? 's' : ''}
					</div>
				</PAXInfo>

				<StyledFeatures>
					{DESCRIPTORS.map((feature, i) => (
						<div className='feature' key={i}>
							{feature.icon}
							<span>{feature.text}</span>
						</div>
					))}

					<MoreDetailsButton
						onClick={() => setIsInfoSheetOpen(true)}
						data-qa-marker='more-details-button'
					>
						More Details
						<ArrowIcon />
					</MoreDetailsButton>
				</StyledFeatures>

				<StyledSeparator />

				<PricingSection>
					<PriceWrapper>
						<StyledPrice>
							{currencySymbol} {price.retailPrice}
						</StyledPrice>
					</PriceWrapper>
				</PricingSection>

				<Button
					data-qa-marker='select-button'
					onClick={handleSelectButtonClick}
					size='medium'
					text={'Select'}
					isLoading={false}
					color='purps'
					className='button'
					variant='primary'
				/>
			</StyledContentContainer>

			<Conditional if={isInfoSheetOpen}>
				<SlideUpPopup
					showCloseButton
					heading={vehicleCategoryReadableName}
					popupHeight={MWEB_BOTTOM_SHEET_HEIGHT_PERCENT}
					onClose={() => setIsInfoSheetOpen(false)}
				>
					<StyledRatingSection>
						<span className='rating-number'>
							{getRandomNumberBetween(4.3, 4.5)}
						</span>
						<StarFullSvg />
						<span className='reviews-count'>
							{getRandomNumberBetween(1.3, 1.5)}k
						</span>
					</StyledRatingSection>

					<div className='separator'></div>

					<AirportTransferFeaturesList />

					<PricingSection>
						<PriceWrapper>
							<StyledPrice>
								{currencySymbol} {price.retailPrice}
							</StyledPrice>
						</PriceWrapper>

						<Button
							onClick={handleSelectButtonClick}
							size='medium'
							text={'Proceed'}
							isLoading={false}
							color='purps'
							variant='primary'
							className='button'
							data-qa-marker='proceed-button'
						/>
					</PricingSection>
				</SlideUpPopup>
			</Conditional>
		</StyledProductCardContainer>
	);
};
