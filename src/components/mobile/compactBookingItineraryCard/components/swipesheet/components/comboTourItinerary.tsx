/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Icon } from '@headout/eevee';
import Ticket from '@headout/onix/web/ui/stroke/Ticket';

import Conditional from 'Components/common/conditional';
import { ComboPaxDetails } from 'Components/desktop/bookingItineraryCard/components/comboPaxDetails';
import { TourNumber } from 'Components/desktop/bookingItineraryCard/components/comboSelection';

import { CalendarSmall } from 'Assets/svg/checkout/Calendar';
import { Clock } from 'Assets/svg/checkout/clock';

import { getTourSlotDetails } from 'Utils/bookingFlowUtils';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { getTour } from 'Utils/pricingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { CHECKOUT_DATE_TIME_DELIMITER } from 'Constants/constants';

import { Heading, RowLayout, Text } from '../../style';

const Layout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 12px;
`;

const HeadingLayout = styled.div`
	padding: 0.75rem 0;
	background: linear-gradient(90deg, #fff 0%, #f6f6f6 100%);
	border-radius: 4px;
`;

const SelectionLayout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 8px;
`;

const TourHeadingRow = styled(RowLayout)`
	column-gap: 8px;
`;

const TourNumberWithMargin = styled(TourNumber)`
	& > div {
		margin-top: -1px;
		margin-bottom: 1px;
		font-variant-numeric: tabular-nums;
	}
`;

export const TourItinerary = ({
	tourId,
	tourNumber,
	pricing,
	booking,
	id,
}: {
	tourId: string;
	pricing: any;
	tourNumber: number;
	booking: any;
	id: string;
}) => {
	const intl = useIntlAdapter();
	const tour = getTour(pricing, tourId);
	const selectionState = getTourSelectionState(booking, tourId);
	const {
		name: tourName = '',
		primaryVariantName = '',
		parentProductName: productName = '',
	} = tour ?? {};
	const variantName = primaryVariantName || tourName;

	const [tourSelectionDate, tourSelectionTime] = (
		getTourSlotDetails(
			selectionState,
			intl,
			CHECKOUT_DATE_TIME_DELIMITER,
		) ?? ''
	).split(CHECKOUT_DATE_TIME_DELIMITER);

	return (
		<Layout>
			<HeadingLayout>
				<TourHeadingRow>
					<TourNumberWithMargin>
						<div>{tourNumber}</div>
					</TourNumberWithMargin>
					<Heading $allowOverflow>{productName}</Heading>
				</TourHeadingRow>
			</HeadingLayout>
			<SelectionLayout>
				<Conditional if={tourSelectionDate}>
					<RowLayout>
						<CalendarSmall />
						<Text $allowOverflow $removeBottomPadding>
							{tourSelectionDate}
						</Text>
					</RowLayout>
				</Conditional>
				<Conditional if={tourSelectionTime}>
					<RowLayout>
						<Clock />
						<Text $allowOverflow $removeBottomPadding>
							{tourSelectionTime}
						</Text>
					</RowLayout>
				</Conditional>
				<Conditional if={variantName}>
					<RowLayout>
						<Icon svg={Ticket} width={16} />
						<Text $allowOverflow $removeBottomPadding>
							{variantName}
						</Text>
					</RowLayout>
				</Conditional>
			</SelectionLayout>
			<SelectionLayout>
				<ComboPaxDetails
					id={id}
					selectionState={selectionState}
					tourId={tourId}
					isMobile
					shouldShowEachPaxPrice
				/>
			</SelectionLayout>
		</Layout>
	);
};
