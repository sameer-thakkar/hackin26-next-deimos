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

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const SubtextWrapper = styled.div`
	display: flex;
	justify-content: space-between;
`;

const SubtextSection = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_XS)}
	color: ${colors.GREY['44']};
	filter: opacity(0.7);
`;

export const ServiceFeesSubtext = ({
	pricing,
	booking,
}: {
	pricing: any;
	booking: any;
}) => {
	const { extraCharges, isPricingInclusiveOfExtraCharges } =
		getDefaultPriceProfileData({ pricing, booking }) || {};

	if (!isPricingInclusiveOfExtraCharges) return null;

	const { currency } = pricing;
	const { selectionMap } = booking;
	const numPax = getSelectedNumberFromMap(
		getDefaultPaxType(pricing),
		selectionMap,
	);
	const tickets =
		numPax > 1
			? `${numPax} ${strings.TICKETS}`
			: `${numPax} ${strings.TICKET}`;
	const totalExtraCharges = numPax * extraCharges;

	return (
		<SubtextWrapper>
			<SubtextSection>{tickets}</SubtextSection>
			<SubtextSection>
				{strings.formatString(
					strings.EXTRA_CHARGES.SERVICE_FEE.INCL,
					formatPrice(totalExtraCharges, currency),
				)}
			</SubtextSection>
		</SubtextWrapper>
	);
};
