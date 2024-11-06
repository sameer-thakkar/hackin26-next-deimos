import { MutableRefObject, ReactElement } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { isExternalSeatmapProduct } from 'Utils/bookingFlowUtils';
import { isBroadwayShow } from 'Utils/bookingUtils';
import {
	getBookingPriceBreakup,
	getPricesBreakupBySeatId,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import { getTour } from 'Utils/pricingUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { BOOKING_FLOW_TYPE, PROFILE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import { usePaxDetailContext } from '../hooks/usePaxDetailContext';

import { AdditionalFees } from './additionalFees';
import { PriceDetail } from './PriceDetail';

const Layout = styled.div<{
	$isDesktop?: boolean;
	$disableBottomBorder?: boolean;
}>`
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	${({ $isDesktop }) =>
		$isDesktop &&
		getRemValuesForStyling({
			padding: 16,
		})};

	border-top: ${({ $isDesktop }) =>
		$isDesktop && `1px solid ${colors.GREY_DS.G6}`};

	${({ $isDesktop }) =>
		!$isDesktop &&
		getRemValuesForStyling({
			'padding-left': 12,
			'padding-right': 12,
			'padding-bottom': 16,
		})};

	${({ $disableBottomBorder }) =>
		$disableBottomBorder && 'border-bottom: none !important'};
`;

export const PaxDetail = ({
	seatNumbers,
	isMobile = false,
	showTooltipOnClick = false,
	shouldShowEachPaxPrice = false,
	tooltipRef,
	id,
	showTourIdBasedBreakup,
	isCustomBreakupCard = false,
}: {
	seatNumbers?: string[];
	isMobile?: boolean;
	showTooltipOnClick?: boolean;
	showTourIdBasedBreakup?: boolean;
	shouldShowEachPaxPrice?: boolean;
	id: string;
	tooltipRef?: MutableRefObject<{
		closeTooltip: () => void;
	} | null>;
	isCustomBreakupCard?: boolean;
}) => {
	const {
		pricesWithSelections,
		booking,
		getInventory,
		currency,
		getPriceBreakupByPaxType,
		breakup,
		product,
		pricing,
	} = usePaxDetailContext({
		seatNumbers,
		id,
	});
	const inventory = getInventory();

	if (!inventory) return null;

	const { priceProfile, paxValidation } = inventory;

	if (!priceProfile) return null;

	const { priceProfileType, persons } = priceProfile;
	const isSeatmap = product?.flowType === BOOKING_FLOW_TYPE.SEATMAP;
	const groupPrice = getBookingPriceBreakup(
		breakup,
		booking.selectedTourId,
	)?.finalPrice;

	const priceBreakupBySeatId = getPricesBreakupBySeatId(breakup);
	let paxDetailComponent: Array<ReactElement> | ReactElement | null = null;

	if (pricesWithSelections?.length === 0) {
		paxDetailComponent = (
			<PriceDetail
				selection={strings.PMPCMN_NO_TICKETS_MESSAGE}
				price={formatPrice(0, currency)}
				isMobile={isMobile}
			/>
		);
	}

	if (
		!paxDetailComponent &&
		isExternalSeatmapProduct(product) &&
		priceBreakupBySeatId
	) {
		if (priceBreakupBySeatId) {
			paxDetailComponent = Object.keys(priceBreakupBySeatId).map(
				(item: string, index: number) => {
					const priceText = formatPrice(
						priceBreakupBySeatId[item],
						currency,
					);
					const paxSelectionText = item;

					return (
						<PriceDetail
							key={index}
							selection={paxSelectionText}
							price={priceText}
							isMobile={isMobile}
						/>
					);
				},
			);
		}
	}

	if (!paxDetailComponent && isSeatmap) {
		paxDetailComponent = pricesWithSelections.map(
			(
				{ number, price, originalPrice, displayName, type },
				index: number,
			) => {
				const priceToShow =
					price > originalPrice ? price : originalPrice;
				const totalPriceForSelection =
					priceToShow *
					(priceProfileType === 'PER_GROUP' ? 1 : number);
				const priceText = formatPrice(totalPriceForSelection, currency);
				const priceForEachPax = formatPrice(priceToShow, currency);
				const paxSelectionText = `${number} ${displayName || type}`;

				return (
					<PriceDetail
						key={index}
						selection={
							shouldShowEachPaxPrice
								? `${paxSelectionText} (${priceForEachPax} ${strings.EACH})`
								: paxSelectionText
						}
						price={priceText}
						isMobile={isMobile}
					/>
				);
			},
		);
	}

	if (!paxDetailComponent && priceProfileType === PROFILE_TYPE.PER_PERSON) {
		paxDetailComponent = persons?.map(
			(
				{ type: paxType, retailPrice: priceForEachPax }: any,
				index: number,
			) => {
				const paxNum = booking?.selectionMap?.[paxType];
				const name =
					(Number(paxNum) > 1
						? strings.CP_PERSON_TYPES[paxType]?.plural
						: strings.CP_PERSON_TYPES[paxType]?.singular) ||
					paxValidation?.[paxType]?.displayName;
				const price =
					getPriceBreakupByPaxType()?.[paxType]?.retailPrice;
				if (typeof price !== 'number') return null;

				const paxSelectionText =
					isBroadwayShow(product) && seatNumbers
						? `${paxNum} ${
								getTour(pricing, booking?.selectedTourId)
									?.variantName ?? seatNumbers?.join?.(', ')
						  }`
						: `${paxNum} ${name}`;
				const priceText = formatPrice(price, currency);
				const priceForEachPaxWithCurrency = formatPrice(
					priceForEachPax,
					currency,
				);

				return (
					<Conditional key={paxType} if={Number(paxNum) > 0}>
						<PriceDetail
							selection={
								shouldShowEachPaxPrice
									? `${paxSelectionText} (${priceForEachPaxWithCurrency} ${strings.EACH})`
									: paxSelectionText
							}
							price={priceText}
							isMobile={isMobile}
							dataQaMarker={`ot-pax-details-${index + 1}`}
						/>
					</Conditional>
				);
			},
		);
	}

	if (!paxDetailComponent && Number(groupPrice) > 0 && groupPrice) {
		paxDetailComponent = (
			<PriceDetail
				selection={strings.formatString(
					strings.PPD_GROUP_SIZE,
					booking.groupSize,
				)}
				price={formatPrice(groupPrice, currency)}
				isMobile={isMobile}
			/>
		);
	}

	return (
		<Layout
			$disableBottomBorder={isCustomBreakupCard}
			$isDesktop={!isMobile}
		>
			{paxDetailComponent}
			<AdditionalFees
				breakup={breakup}
				isMobile={isMobile}
				showTooltipOnClick={showTooltipOnClick}
				tooltipRef={tooltipRef}
				tourId={showTourIdBasedBreakup ? booking.selectedTourId : null}
			/>
		</Layout>
	);
};
