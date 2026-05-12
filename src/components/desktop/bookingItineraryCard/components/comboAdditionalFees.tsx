import { type MutableRefObject, useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { ToolTipWrapper } from 'Components/common/toolTip';
import { overflowDisableWithEllipses } from 'Components/mobile/compactBookingItineraryCard/components/style';

import { getFeeLabel } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getTour } from 'Utils/pricingUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { ICurrency } from 'Constants/currency';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { PriceDetail, Selection } from './PriceDetail';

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
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	max-width: 20rem;
	margin-bottom: -2px;
`;

const FeeValue = styled(Fees)`
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
`;

const Layout = styled.div<{ $showTooltipOnClick: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	overflow: hidden;
	${getRemValuesForStyling({ 'margin-bottom': 12 })}
	padding: ${({ $showTooltipOnClick }) =>
		$showTooltipOnClick ? '0.25rem' : 0};
	${Selection} {
		${overflowDisableWithEllipses}
	}
`;

const Message = styled.div<{ $showTooltipOnClick: boolean }>`
	padding: ${({ $showTooltipOnClick }) =>
		$showTooltipOnClick ? '0.75rem' : '0.5rem 1.25rem'};
	${getFontDetailsByLabel(TYPE_LABELS.LIST_SMALL)};
	color: ${colors.GREY['66']};
	display: flex;
	align-items: center;
	gap: 6px;
`;

const ProcessingChargeWrapper = styled.div<{ $showTooltipOnClick: boolean }>`
	background-color: ${colors.GREY.F8};
	margin: ${({ $showTooltipOnClick }) =>
		$showTooltipOnClick ? '0 -0.5rem -0.5rem' : '0 -1.25rem -0.9375rem'};
`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const StyledBox = styled(Box as any)`
	p {
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	}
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
	const intl = useIntlAdapter();
	const isDesktop = !isMobile;
	const Wrapper = showTooltipOnClick ? CustomStyledRow : Row;

	const feeTypes = useMemo(() => {
		const feeTypes: string[] = [];
		tourFeesList.forEach(tourFee => {
			if (tourFee.extraCharges.value <= 0) return;
			if (feeTypes.includes(tourFee.extraCharges.name)) return;
			feeTypes.push(tourFee.extraCharges.name);
		});
		return feeTypes.map(feeType => getFeeLabel(intl, feeType));
	}, [intl, tourFeesList]);

	const tooltipContent = (
		<>
			<Layout $showTooltipOnClick={showTooltipOnClick}>
				<Conditional if={feeTypes.length === 1}>
					<StyledBox>
						<Text
							role='heading'
							textStyle='ui.label.large.heavy'
							as='p'
						>
							{feeTypes[0]}
						</Text>
					</StyledBox>
				</Conditional>
				{tourFeesList.map((breakupItem: any) => {
					const {
						tourId,
						extraCharges: {
							value: extraChargesValue,
							name: feeName,
						},
					} = breakupItem;
					const tour = getTour(pricing, tourId);
					const feeLabel = getFeeLabel(intl, feeName);

					return (
						<Conditional if={extraChargesValue !== 0} key={tourId}>
							<Conditional if={feeTypes.length > 1}>
								<StyledBox>
									<Text
										role='heading'
										textStyle='ui.label.large.heavy'
										as='p'
									>
										{feeLabel}
									</Text>
								</StyledBox>
							</Conditional>
							<PriceDetail
								selection={getPrefixedTourName(tour)}
								price={formatPrice(extraChargesValue, currency)}
								isMobile={isMobile}
							/>
						</Conditional>
					);
				})}
			</Layout>
			<ProcessingChargeWrapper $showTooltipOnClick={showTooltipOnClick}>
				<Message $showTooltipOnClick={showTooltipOnClick}>
					{intl.t('EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_TEXT')}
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
				<FeeText $isDesktop={isDesktop}>{feeTypes.join(', ')}</FeeText>
			</PriceBreakupItemTooltip>
			<FeeValue $isDesktop={isDesktop}>
				{formatPrice(totalFees, currency)}
			</FeeValue>
		</Wrapper>
	);
};
