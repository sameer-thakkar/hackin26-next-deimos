import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import {
	getCurrency,
	getExtraChargesList,
	getFeeLabel,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const Row = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 0.5rem;
`;

const Fees = styled.div<{ $isDesktop: boolean; $isLoading?: boolean }>`
	${({ $isDesktop }) =>
		$isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.LIST_MEDIUM)
			: getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR)}
	color: ${colors.GREY['44']};
`;

export const FeeText = styled(Fees)<{ $disableTooltip?: boolean }>`
	text-decoration: ${({ $disableTooltip }) =>
		$disableTooltip ? 'none' : 'underline'};
`;

export const FeeValue = styled(Fees)`
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};w
	position: relative;
	${({ $isLoading }) =>
		$isLoading
			? `&::after {
					content: '';
					position: absolute;
					right: 0;
					top: 0;
					width: 100%;
					height: 100%;
					background-color: #ffffff80;
					animation: loaderFadeIn 100ms ease-in-out forwards;
				}`
			: `&::before {
					content: '';
					position: absolute;
					right: 0;
					top: 0;
					width: 100%;
					height: 100%;
					background-color: #ffffff80;
					animation: loaderFadeOut 100ms ease-in-out forwards;
				}`};
`;

const Message = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.LIST_SMALL)}
	color: ${colors.GREY['66']};
`;

export const AdditionalFees = ({
	breakup,
	isMobile = false,
	isLoading,
}: any) => {
	const currency = getCurrency(breakup);
	const extraChargesList = getExtraChargesList(breakup);
	const isDesktop = !isMobile;

	if (!extraChargesList?.length) {
		return null;
	}

	return extraChargesList?.map((item: any) => {
		const { name, value } = item;

		const tooltip =
			name.toLowerCase() === 'fees' ? (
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
						{getFeeLabel(name)}
					</FeeText>
				</PriceBreakupItemTooltip>
			) : (
				<FeeText $disableTooltip={true} $isDesktop={isDesktop}>
					{getFeeLabel(name)}
				</FeeText>
			);

		return (
			<Row key={name}>
				{tooltip}
				<FeeValue $isDesktop={isDesktop} $isLoading={isLoading}>
					{formatPrice(value, currency)}
				</FeeValue>
			</Row>
		);
	});
};
