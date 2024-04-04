import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import {
	getBroadwaySeatVariantName,
	getDefaultPaxType,
	getDefaultPriceProfileData,
} from 'Utils/bookingFlowUtils';
import { getSelectedNumberFromMap } from 'Utils/bookingUtils';
import { formatPrice } from 'Utils/gen';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const Layout = styled.div<{
	$isDesktop?: boolean;
}>`
	display: flex;
	flex-direction: column;
	gap: 0.8rem;
	border-top: ${({ $isDesktop }) =>
		$isDesktop && `1px solid ${colors.GREY_DS.G6}`};
	padding: ${({ $isDesktop }) =>
		$isDesktop ? `1.6rem 0` : `0.4rem 0 0.8rem`};
`;

const Row = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 0.8rem;
`;

const Selection = styled.div<{ $color?: string; $isDesktop: boolean }>`
	${({ $isDesktop }) =>
		$isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)
			: getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR)};

	font-weight: ${({ $isDesktop }) =>
		$isDesktop ? fonts.FONT_WEIGHT.NORMAL : fonts.FONT_WEIGHT.MEDIUM};
	color: ${({ $color }) => $color ?? colors.GREY['44']};
`;

const Price = styled.div<{ $color?: string; $isDesktop: boolean }>`
	${({ $isDesktop }) =>
		$isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)
			: getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR_HEAVY)};
	color: ${({ $color }) => $color ?? colors.GREY['44']};
`;

const Fees = styled.div<{ $isDesktop: boolean }>`
	${({ $isDesktop }) =>
		$isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.LIST_MEDIUM)
			: getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR)};
	color: ${colors.GREY['44']};
`;

const FeeText = styled(Fees)`
	text-decoration: underline;
`;

const FeeValue = styled(Fees)`
	font-weight: ${({ $isDesktop }) =>
		$isDesktop ? fonts.FONT_WEIGHT.MEDIUM : fonts.FONT_WEIGHT.NORMAL};
`;

const Message = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.LIST_SMALL)}
	color: ${colors.GREY['66']};
`;

export const ExtraChargesPriceBreakup = ({
	pricing,
	booking,
	product,
	seatNumbers,
	isDesktop,
}: {
	pricing: any;
	booking: any;
	product: any;
	seatNumbers: string | null;
	isDesktop: boolean;
}) => {
	const { extraCharges, isPricingInclusiveOfExtraCharges, listingPrice } =
		getDefaultPriceProfileData({ pricing, booking }) || {};

	if (!isPricingInclusiveOfExtraCharges) return null;

	const { currency } = pricing;
	const { selectedTourId, selectedVariantId, selectionMap } = booking;
	const numPax = getSelectedNumberFromMap(
		getDefaultPaxType(pricing),
		selectionMap,
	);
	const seatVariantName = selectedTourId
		? getBroadwaySeatVariantName({
				product,
				selectedVariantId,
		  })
		: '-';
	const selections = `${numPax} ${seatVariantName ?? seatNumbers}`;
	const totalExtraCharges = numPax * extraCharges;
	const priceExclusiveOfExtraCharges =
		numPax * listingPrice - totalExtraCharges;

	return (
		<Layout
			$isDesktop={isDesktop}
			className={'extra-charges-breakup-wrapper'}
		>
			<Row>
				<Selection $isDesktop={isDesktop}>{selections}</Selection>
				<Price $isDesktop={isDesktop}>
					{formatPrice(priceExclusiveOfExtraCharges, currency)}
				</Price>
			</Row>
			<Row>
				<PriceBreakupItemTooltip
					showInfoIconOnMobile={false}
					tooltipHTML={
						<Message>
							{strings.EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_TEXT}
						</Message>
					}
					position='br'
					tooltipType='service fee'
					trackMultiple
				>
					<FeeText $isDesktop={isDesktop}>
						{strings.CP_BREAKUP_SECTION_TYPES.FEES}
					</FeeText>
				</PriceBreakupItemTooltip>
				<FeeValue $isDesktop={isDesktop}>
					{formatPrice(totalExtraCharges, currency)}
				</FeeValue>
			</Row>
		</Layout>
	);
};
