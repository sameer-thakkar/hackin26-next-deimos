import { RootStateOrAny, useSelector } from 'react-redux';
import Image from 'next/image';

import Button from '@headout/aer/src/atoms/Button';

import {
	BestValueBooster,
	StyledPrice,
} from 'Components/common/airportTransfers/selectPage/styles';
import Conditional from 'Components/common/conditional';

import { LuggageIcon, PAXIcon } from 'Assets/svg/airportTransfers/productCard';
import { LightningSvg } from 'Assets/svg/desktop/lightning';
import { StarFullSvg } from 'Assets/svg/star';

import { usePushToCheckout } from 'Hooks/airportTransfers/usePushToCheckout';
import { TAirportTransfersFetchQuotesResponse } from 'Utils/airportTransfers/types';
import { getCurrencyLocalSymbolByCode } from 'Utils/currencyUtils';
import { getRandomNumberBetween } from 'Utils/gen';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import SedanSvg from 'Static/svg/desktop/airportTransfers/sedan.svg';

import {
	DashedSeparator,
	DescriptorsContainer,
	Feature,
	InfoContainer,
	PriceAndCTASection,
	PriceWrapper,
	StyledImageContainer,
	StyledProductCardContainer,
	StyledRatingContainer,
	StyledRatingNumber,
	StyledReviewsNumber,
	StyledTitle,
	StyledTitleAndRatingWrapper,
} from './style';

export const SelectPageProductCard = ({
	quote,
	index,
}: {
	quote: TAirportTransfersFetchQuotesResponse['quotes'][0];
	index: number;
}) => {
	const { price, vehicle, priceCurrency, quoteId } = quote;

	const currencySymbol =
		useSelector<RootStateOrAny, string>(state =>
			getCurrencyLocalSymbolByCode(state, priceCurrency),
		) ?? priceCurrency;

	const vehicleCategoryReadableName = vehicle.vehicleCategory
		.split('_')
		.map(word => capitalizeFirstLetter(word))
		.join(' ');

	const showBestValueBooster = index === 0;

	const pushToCheckout = usePushToCheckout({
		quoteId,
		index,
	});

	const handleSelectButtonClick = () => {
		pushToCheckout();
	};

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
						objectFit='contain'
					/>
				) : (
					<Image
						src={SedanSvg}
						alt='sedan'
						layout='fill'
						objectFit='cover'
					/>
				)}
			</StyledImageContainer>

			<InfoContainer>
				<StyledTitleAndRatingWrapper>
					<StyledTitle>{vehicleCategoryReadableName}</StyledTitle>

					<svg
						xmlns='http://www.w3.org/2000/svg'
						width='4'
						height='4'
						viewBox='0 0 4 4'
						fill='none'
					>
						<circle cx='2' cy='2' r='2' fill='#E2E2E2' />
					</svg>
					<StyledRatingContainer>
						<StyledRatingNumber>
							{getRandomNumberBetween(4.3, 4.5)}
						</StyledRatingNumber>

						<StarFullSvg />
						<StyledReviewsNumber>
							({getRandomNumberBetween(1.3, 1.5)}k)
						</StyledReviewsNumber>
					</StyledRatingContainer>
				</StyledTitleAndRatingWrapper>

				<DescriptorsContainer>
					<Feature>
						<PAXIcon />
						{vehicle.paxCapacity.GENERAL}{' '}
						{`Adult${vehicle.paxCapacity.GENERAL > 1 ? 's' : ''}`}
					</Feature>

					<Feature>
						<LuggageIcon /> {vehicle.luggageCapacity} Luggage
						{` piece${vehicle.luggageCapacity > 1 ? 's' : ''}`}
					</Feature>
				</DescriptorsContainer>
			</InfoContainer>

			<DashedSeparator />

			<PriceAndCTASection>
				{/* <ScratchPrice>
					from <span className='scratch-price'>$ 50</span>
				</ScratchPrice> */}

				<PriceWrapper>
					<StyledPrice>
						{currencySymbol} {price.retailPrice}
					</StyledPrice>
					{/* <SavePercentTag> Save 5%</SavePercentTag> */}
				</PriceWrapper>

				<Button
					onClick={handleSelectButtonClick}
					size='medium'
					text={'Select'}
					isLoading={false}
					color='purps'
					variant='primary'
					data-qa-marker='select-button'
				/>
			</PriceAndCTASection>
		</StyledProductCardContainer>
	);
};
