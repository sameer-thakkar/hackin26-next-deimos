/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { TotalPayable } from './totalPayable';

const Layout = styled.div<{ $showBorder?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 0.375rem;

	${getRemValuesForStyling({
		'padding-top': 16,
		'margin-left': 12,
		'margin-right': 12,
	})};

	border-top: ${({ $showBorder }) =>
		$showBorder && `1px solid ${colors.GREY_DS.G6}`};
`;

const BillableCurrency = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL)}
	color: ${colors.GREY['88']};
	text-decoration: underline;
`;

export const Summary = ({
	hasFeeDiscountSection,
	id,
}: {
	hasFeeDiscountSection: boolean;
	id: string;
}) => {
	const { priceAsString, billableCurrency, currency } = useBreakupContext({
		id,
	});

	return (
		<Layout $showBorder={!hasFeeDiscountSection}>
			<TotalPayable priceAsString={priceAsString} />
			<Conditional if={billableCurrency?.code !== currency?.code}>
				<PriceBreakupItemTooltip
					showInfoIconOnMobile={false}
					tooltipHTML={
						<LP className='block'>
							{strings.formatString(
								strings.CP_BILLABLE.DESCRIPTION,
								<b>{`${currency?.currencyName} (${currency?.code})`}</b>,
								<b>{`${billableCurrency?.currencyName} (${billableCurrency?.code})`}</b>,
							)}
						</LP>
					}
					tooltipType='billable currency'
					trackMultiple
				>
					<BillableCurrency>
						{billableCurrency
							? strings.formatString(
									strings.CP_BILLABLE.CURRENCY,
									billableCurrency?.code,
							  )
							: null}
					</BillableCurrency>
				</PriceBreakupItemTooltip>
			</Conditional>
		</Layout>
	);
};
