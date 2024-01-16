import { useSelector } from 'react-redux';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import { Info } from 'Assets/svg/checkout/Info';

import { formatPrice, truncateWithEllipsis } from 'Utils/gen';
import { getTour } from 'Utils/pricingUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';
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
	gap: 0.8rem;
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
	gap: 1.2rem;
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

const ProcessingChargeWrapper = styled.div`
	background-color: ${colors.GREY.F8};
	margin: 0px -1.7rem -1.5rem;
`;

export const ComboAdditionalFees = ({
	totalFees,
	tourFeesList,
	currency,
	pricing,
	isMobile = false,
}: {
	totalFees: number;
	currency: ICurrency;
	tourFeesList: Array<Record<string, any>>;
	pricing: any;
	isMobile?: boolean;
}) => {
	const isDesktop = !isMobile;

	const currenciesMap = useSelector(state => getCurrenciesMap(state));

	const tooltipHtml = (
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
								price={formatPrice(
									extraChargesValue,
									currenciesMap[currency],
								)}
								isMobile={isMobile}
							/>
						</Conditional>
					);
				})}
			</Layout>
			<ProcessingChargeWrapper>
				<Message>
					<Info />
					{strings.EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_MESSAGE}
				</Message>
			</ProcessingChargeWrapper>
		</>
	);

	return (
		<Row>
			<PriceBreakupItemTooltip
				showInfoIconOnMobile={false}
				tooltipHTML={tooltipHtml}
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
		</Row>
	);
};
