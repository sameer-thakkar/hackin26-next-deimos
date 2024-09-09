import { MutableRefObject } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { ToolTipWrapper } from 'Components/common/toolTip';

import { Info } from 'Assets/svg/checkout/Info';

import { formatPrice, truncateWithEllipsis } from 'Utils/gen';
import { getTour } from 'Utils/pricingUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';

import { ICurrency } from 'Constants/currency';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { PriceDetail } from './PriceDetail';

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

const Fees = styled.div<{ $isDesktop: boolean }>`
	${({ $isDesktop }) =>
		$isDesktop
			? getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)
			: getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR)}
	color: ${colors.GREY['44']};
`;

const FeeText = styled(Fees)`
	text-decoration: underline;
	background-color: ${colors.WHITE};
`;

const FeeValue = styled(Fees)`
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
`;

const Layout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	overflow: hidden;
	${getRemValuesForStyling({ 'margin-bottom': 12 })}
`;

const Message = styled.div`
	${getRemValuesForStyling({ padding: 8 })}
	${getFontDetailsByLabel(TYPE_LABELS.LIST_SMALL)};
	color: ${colors.GREY['66']};
	display: flex;
	align-items: center;
	gap: 6px;
`;

const ProcessingChargeWrapper = styled.div<{ $showTooltipOnClick: boolean }>`
	background-color: ${colors.GREY.F8};
	margin: ${({ $showTooltipOnClick }) =>
		$showTooltipOnClick
			? '0 -0.3125rem -0.3125rem'
			: '0px -1.0625rem -0.9375rem'};
`;

export const ComboAdditionalFees = ({
	totalFees,
	tourFeesList,
	currency,
	pricing,
	isMobile = false,
	showTooltipOnClick = false,
	tooltipRef,
}: {
	totalFees: number;
	currency: ICurrency;
	tourFeesList: Array<Record<string, any>>;
	pricing: any;
	isMobile?: boolean;
	showTooltipOnClick?: boolean;
	tooltipRef?: MutableRefObject<{
		closeTooltip: () => void;
	} | null>;
}) => {
	const isDesktop = !isMobile;
	const Wrapper = showTooltipOnClick ? CustomStyledRow : Row;

	const tooltipContent = (
		<>
			<Layout>
				{tourFeesList.map((breakupItem: any) => {
					const {
						tourId,
						extraCharges: { value: extraChargesValue },
					} = breakupItem;
					const tour = getTour(pricing, tourId);

					return (
						<Conditional if={extraChargesValue !== 0} key={tourId}>
							<PriceDetail
								selection={strings.formatString(
									strings.CP_BREAKUP_SECTION_TYPES.FEES_FOR,
									truncateWithEllipsis({
										text: getPrefixedTourName(tour),
										limit: 25,
									}),
								)}
								price={formatPrice(extraChargesValue, currency)}
								isMobile={isMobile}
							/>
						</Conditional>
					);
				})}
			</Layout>
			<ProcessingChargeWrapper $showTooltipOnClick={showTooltipOnClick}>
				<Message>
					<Info />
					{strings.EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_MESSAGE}
				</Message>
			</ProcessingChargeWrapper>
		</>
	);

	const tooltipHtml = showTooltipOnClick ? (
		<div onClick={e => e.stopPropagation()}>{tooltipContent}</div>
	) : (
		tooltipContent
	);

	return (
		<Wrapper>
			<PriceBreakupItemTooltip
				showInfoIconOnMobile={false}
				tooltipHTML={tooltipHtml}
				tooltipRef={tooltipRef}
				renderDesktopToolTipOnMobile={showTooltipOnClick}
				position='br'
				tooltipType='service fee'
				hideOverflow
				trackMultiple
			>
				<FeeText $isDesktop={isDesktop}>
					{strings.CP_BREAKUP_SECTION_TYPES.FEES}
				</FeeText>
			</PriceBreakupItemTooltip>
			<FeeValue $isDesktop={isDesktop}>
				{formatPrice(totalFees, currency)}
			</FeeValue>
		</Wrapper>
	);
};
