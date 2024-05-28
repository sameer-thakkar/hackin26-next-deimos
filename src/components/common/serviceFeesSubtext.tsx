import { useSelector } from 'react-redux';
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

export const ServiceFeesSubtext = ({
	pricing,
	booking,
}: {
	pricing: any;
	booking: any;
}) => {
	const { currency } = pricing;
	const { extraCharges } =
		getDefaultPriceProfileData({ pricing, booking }) ||
		pricing?.variants[0]?.listingPrice ||
		{};

	const deviceType = useSelector(state => getDeviceType(state));
	if (!extraCharges) return <></>;

	return (
		<SubtextSection $isMobile={deviceType === DEVICE_TYPE.MOBILE}>
			{strings.formatString(
				strings.BROADWAY_FEE,
				formatPrice(extraCharges, currency),
			)}
		</SubtextSection>
	);
};
