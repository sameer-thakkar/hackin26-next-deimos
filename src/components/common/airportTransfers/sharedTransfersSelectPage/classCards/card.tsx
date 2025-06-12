import { memo, useLayoutEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { useSelector } from 'react-redux';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import { strings } from '@headout/aqua';
import { Icon } from '@headout/eevee';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';

import Conditional from 'Components/common/conditional';
import PriceBlock from 'Components/common/priceBlock';

import {
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';

import { trackEvent } from 'Utils/analytics';
import { cleanupVariantInfo } from 'Utils/bookingFlowUtils';
import { getListingPrice, getTour } from 'Utils/pricingUtils';
import type { ITour } from 'Utils/sharedAirportTransfer/types';
import { getPricing } from 'Utils/stateUtils';
import {
	capitalizeFirstLetterAndLowercaseRest,
	capitalizeOnlyFirstLetter,
} from 'Utils/stringUtils';

import {
	TRIP_TYPE_OPTIONS,
	VARIANT_INFO_FIRST_LINE_REGEX,
} from 'Constants/sharedAirportTransfers';

import TYPE_LABELS from 'Static/typography/labels';

import type { TClassCardProps } from './interface';
import { Header, StyledContainer, VariantInfo } from './style';
import { getTicketLabel } from './utils';

export const ClassCard = ({
	tier,
	tierProperty,
	inventory,
	tourId,
	isAvailable,
	hasOtherPrices,
	isFullWidth = false,
	isSelected,
	currency,
	tgid,
	onSelect,
	index,
}: TClassCardProps) => {
	const { variantInfo, variantName } = useSelector(state => {
		const tour = getTour(getPricing(state, tgid), tourId) as ITour;

		const variantName = tour?.variantName;
		const variantInfo = tour?.variantInfo;

		const isRoundTripTour = tour?.additionalPropertiesV2.some(
			p => p.value === TRIP_TYPE_OPTIONS.ROUND_TRIP,
		);

		const firstLineRemovedVariantInfo = variantInfo
			?.replace(VARIANT_INFO_FIRST_LINE_REGEX, '')
			.trim();

		const transformedVariantInfo = isRoundTripTour
			? firstLineRemovedVariantInfo
			: variantInfo;

		return {
			variantName,
			variantInfo: transformedVariantInfo,
		};
	});

	const cleanedUpVariantInfo = cleanupVariantInfo(variantInfo);

	/**
	 * Adjusts the height of class card headers to match the height of the tallest header.
	 * This ensures that all class card headers have the same height for consistent styling.
	 *
	 * Only for browsers that do not support subgrid. Remove this once subgrid is widely supported.
	 */
	useLayoutEffect(() => {
		if (isFullWidth) return;

		if (CSS.supports('grid-template-rows', 'subgrid')) return;

		const classCardHeaders =
			document.querySelectorAll('.class-card-header');

		const maxHeight = Math.max(
			...Array.from(classCardHeaders).map(
				header => header.getBoundingClientRect().height,
			),
		);

		Array.from(classCardHeaders).forEach(header => {
			(header as HTMLElement).style.height = `${maxHeight}px`;
		});
	}, [isFullWidth]);

	const handleSelect = () => {
		if (!isAvailable) return;

		onSelect();

		trackEvent({
			eventName: 'Variant Filter Applied',
			'Filter Name': 'Tier',
			'Filter Value': capitalizeOnlyFirstLetter(
				tier?.toLowerCase() ?? 'Standard',
			),
		});
	};

	return (
		<StyledContainer
			$selected={isSelected}
			$isUnavailable={!isAvailable}
			onClick={handleSelect}
			data-qa-marker={`tier-card-${index}`}
		>
			<Header
				$isFullWidth={isFullWidth}
				$isUnavailable={!isAvailable}
				className='class-card-header'
			>
				{isSelected && isAvailable ? (
					<RadioButtonSelected className='radio' />
				) : (
					<RadioButtonUnselected
						className={`radio ${!isAvailable ? 'disabled' : ''}`}
					/>
				)}

				<div className='ticket-description'>
					<span className='title'>
						{getTicketLabel({
							isAvailable,
							isFullWidth,
							tier,
							variantName,
							strings,
							tierProperty,
						})}
					</span>

					<Conditional if={!isAvailable}>
						<p className='unavailable'>
							<Icon svg={InfoCircle} width={20} height={20} />
							{
								strings.SHARED_AIRPORT_TRANSFER
									.TICKET_TYPE_UNAVAILABLE
							}
						</p>
					</Conditional>
				</div>

				<div className='pricing'>
					<PriceBlock
						listingPrice={getListingPrice(
							inventory,
							currency,
							hasOtherPrices,
						)}
						showSavings
						noPriceFallback={
							<div>
								<TextBlock
									className='block'
									typeSetLabel={TYPE_LABELS.HEADING_XS}
								>
									{capitalizeFirstLetterAndLowercaseRest(
										strings.CMN_SOLD_OUT?.toLowerCase(),
									)}
								</TextBlock>
							</div>
						}
					/>
				</div>
			</Header>

			<div className='separator'></div>

			<VariantInfo $isFullWidth={isFullWidth}>
				<MemoizedReactMarkdown
					cleanedUpVariantInfo={cleanedUpVariantInfo}
				/>
			</VariantInfo>
		</StyledContainer>
	);
};

const MemoizedReactMarkdown = memo(
	({ cleanedUpVariantInfo }: { cleanedUpVariantInfo: string }) => (
		<ReactMarkdown>{cleanedUpVariantInfo}</ReactMarkdown>
	),
);

MemoizedReactMarkdown.displayName = 'MemoizedReactMarkdown';
