import { MutableRefObject } from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { Info } from 'Assets/svg/checkout/Info';

import { getBookingPriceBreakup } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import { getSelectedTourId } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { RowLayout, TextSmall } from '../style';

import { OverflowTotalPayable } from './components/overflowTotalPayable';

const Container = styled.div`
	padding: 1rem 0 2.25rem;
`;

const Conversion = styled.div`
	padding: 1rem 0 0;
`;

const Text = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
`;

const Layout = styled.div`
	display: flex;
	justify-content: space-between;
`;

export const CoversionLayout = styled(RowLayout)`
	padding: 0.75rem;
	border-radius: 8px;
	background-color: ${colors.GREY.G8};
	column-gap: 4px;

	& > :last-child {
		margin-top: -3px;
	}
`;

const TextG3 = styled(TextSmall)`
	color: ${colors.GREY_DS.G3};
`;

export const BillableCurrencyBanner = ({ id }: { id: string }) => {
	const { billableCurrency, currency, billablePriceAsString } =
		useBreakupContext({ id });
	return (
		<Conditional if={billableCurrency?.code !== currency?.code}>
			<Conversion>
				<CoversionLayout>
					<Info />
					<TextG3
						$allowOverflow
						data-qa-marker='ot-currency-charged-banner'
					>
						{billableCurrency
							? strings.formatString(
									strings.MWEB_CHECKOUT_PAGE
										.BILLABLE_CURRENCY_WARNING,
									billableCurrency?.code,
									billablePriceAsString,
							  )
							: null}
					</TextG3>
				</CoversionLayout>
			</Conversion>
		</Conditional>
	);
};

export const TotalPayable = ({
	isInView,
	isOverflowing,
	totalPayableRef,
	onPriceDetailsCallback,
	id,
	isTourTotalPayableVisible,
	isBillableCurrencyBannerVisible = true,
}: {
	id: string;
	isTourTotalPayableVisible?: boolean;
	isBillableCurrencyBannerVisible?: boolean;
	isInView: boolean;
	isOverflowing: boolean;
	totalPayableRef: MutableRefObject<HTMLDivElement | null>;
	onPriceDetailsCallback: () => void;
}) => {
	const { priceAsString, currency, breakup } = useBreakupContext({ id });
	const { selectedTourId } = useSelector(state => ({
		selectedTourId: getSelectedTourId(state, id),
	}));

	const pricePayable =
		isTourTotalPayableVisible &&
		selectedTourId &&
		getBookingPriceBreakup(breakup, selectedTourId);
	const tourPriceAsString =
		isTourTotalPayableVisible &&
		pricePayable &&
		formatPrice(pricePayable.finalPrice, currency);

	return (
		<>
			<Container ref={totalPayableRef}>
				<Layout>
					<Text data-qa-marker='ot-total-payable-text'>
						{strings.CP_TOTAL_PAYABLE}
					</Text>
					<Text>
						{isTourTotalPayableVisible && selectedTourId
							? tourPriceAsString
							: priceAsString}
					</Text>
				</Layout>
				<Conditional if={isBillableCurrencyBannerVisible}>
					<BillableCurrencyBanner id={id} />
				</Conditional>
			</Container>
			<Conditional if={isOverflowing && !isInView}>
				<OverflowTotalPayable
					id={id}
					elRefToHighlight={totalPayableRef}
					onPriceDetailsCallback={onPriceDetailsCallback}
				/>
			</Conditional>
		</>
	);
};
