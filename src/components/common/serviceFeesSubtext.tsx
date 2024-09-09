import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getDefaultPriceProfileData } from 'Utils/bookingFlowUtils';
import { formatPrice } from 'Utils/gen';
import { getDeviceType } from 'Utils/stateUtils';

import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SubtextSection = styled.div<{ $isMobile?: boolean }>`
	color: ${colors.GREY['66']};
	margin-top: 2px;
	${({ $isMobile }) =>
		$isMobile
			? `
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
		margin-left: 29px;
	`
			: `
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		margin-left: 33px;
	`}
`;

const SHOW_PERCENTAGE_FEE_BROADWAY_TGIDS = ['512', '508', '11845', '1293'];

export const ServiceFeesSubtext = ({
	pricing,
	booking,
	id,
}: {
	pricing: any;
	booking: any;
	id: string;
}) => {
	const { currency } = pricing;

	const priceProfileData =
		getDefaultPriceProfileData({ pricing, booking }) ||
		pricing?.variants[0]?.listingPrice ||
		{};

	const { extraCharges, listingPrice } = priceProfileData;

	const percentageString = getExtraChargePercentageString(
		extraCharges,
		listingPrice,
	);

	const priceString = SHOW_PERCENTAGE_FEE_BROADWAY_TGIDS.includes(id)
		? percentageString
		: formatPrice(extraCharges, currency);

	const deviceType = useSelector(state => getDeviceType(state));

	if (!extraCharges) return <></>;

	return (
		<SubtextSection $isMobile={deviceType === DEVICE_TYPE.MOBILE}>
			{strings.formatString(strings.BROADWAY_FEE, priceString)}
		</SubtextSection>
	);
};

const getExtraChargePercentageString = (
	extraCharges: number,
	listingPrice: number,
) => {
	const roundedPercent = Math.round(
		(extraCharges / (listingPrice - extraCharges)) * 100,
	);
	return `${Math.round(roundedPercent)}%`;
};
