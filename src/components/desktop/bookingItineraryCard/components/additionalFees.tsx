import { MutableRefObject } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { ToolTipWrapper } from 'Components/common/toolTip';

import { Info } from 'Assets/svg/checkout/Info';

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

const CustomStyledRow = styled(Row)`
	position: relative;
	${ToolTipWrapper} {
		.core-tooltip {
			padding: 0.5rem;
			border-radius: 8px;
		}
	}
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

const FeeMessageWithIcon = styled.div`
	display: grid;
	grid-template-columns: auto 1fr;
	column-gap: 4px;
	& > div {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${colors.GREY.G3};
		margin-top: -2px;
	}
`;

export const FeeValue = styled(Fees)`
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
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
	showTooltipOnClick = false,
	tooltipRef,
	isLoading,
}: {
	breakup: any;
	isMobile?: boolean;
	showTooltipOnClick?: boolean;
	isLoading?: boolean;
	tooltipRef?: MutableRefObject<{
		closeTooltip: () => void;
	} | null>;
}) => {
	const currency = getCurrency(breakup);
	const extraChargesList = getExtraChargesList(breakup);
	const isDesktop = !isMobile;
	const Wrapper = showTooltipOnClick ? CustomStyledRow : Row;

	if (!extraChargesList?.length) {
		return null;
	}

	return extraChargesList?.map((item: any) => {
		const { name, value } = item;

		const tooltip =
			name.toLowerCase() === 'fees' ? (
				<PriceBreakupItemTooltip
					showInfoIconOnMobile={false}
					tooltipRef={tooltipRef}
					tooltipHTML={
						showTooltipOnClick ? (
							<div onClick={e => e.stopPropagation()}>
								<FeeMessageWithIcon>
									<Info />
									<div>
										{
											strings.EXTRA_CHARGES.SERVICE_FEE
												.TOOLTIP_TEXT
										}
									</div>
								</FeeMessageWithIcon>
							</div>
						) : (
							<Message>
								{strings.EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_TEXT}
							</Message>
						)
					}
					position='br'
					tooltipType='service fee'
					trackMultiple
					renderDesktopToolTipOnMobile={showTooltipOnClick}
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
			<Wrapper key={name}>
				{tooltip}
				<FeeValue $isDesktop={isDesktop} $isLoading={isLoading}>
					{formatPrice(value, currency)}
				</FeeValue>
			</Wrapper>
		);
	});
};
