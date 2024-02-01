import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import { getCurrency, getExtraChargesList } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const Row = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 0.8rem;
`;

const Fees = styled.div<{ $isDesktop: boolean }>`
	${({ $isDesktop }) =>
		$isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.LIST_MEDIUM)
			: getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR)}
	color: ${colors.GREY['44']};
`;

const FeeText = styled(Fees)`
	text-decoration: underline;
`;

const FeeValue = styled(Fees)`
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
`;

const Message = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.LIST_SMALL)}
	color: ${colors.GREY['66']};
`;

export const AdditionalFees = ({ breakup, isMobile = false }: any) => {
	const currency = getCurrency(breakup);
	const extraChargesList = getExtraChargesList(breakup);
	const isDesktop = !isMobile;

	if (!extraChargesList?.length) {
		return null;
	}

	return extraChargesList?.map((item: any) => {
		const { name, value } = item;

		const tooltip = (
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
		);

		return (
			<Row key={name}>
				{tooltip}
				<FeeValue $isDesktop={isDesktop}>
					{formatPrice(value, currency)}
				</FeeValue>
			</Row>
		);
	});
};
