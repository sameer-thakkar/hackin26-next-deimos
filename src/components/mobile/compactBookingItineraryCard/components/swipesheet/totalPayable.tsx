import type { MutableRefObject } from 'react';
import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { BillableAmount } from 'Components/desktop/bookingItineraryCard/components/billableAmount';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { Info } from 'Assets/svg/checkout/Info';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import {
	getCurrenciesMap,
	getSandboxID,
	getSelectedTourId,
} from 'Utils/stateUtils';

import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { RowLayout, TextSmall } from '../style';

import { OverflowTotalPayable } from './components/overflowTotalPayable';

const Container = styled.div<{ $isAddOn?: boolean }>`
	padding: 1rem 0 2.25rem;
	${({ $isAddOn }) =>
		$isAddOn && 'border-top: 1px solid rgba(226, 226, 226, 1)'};
`;

const Conversion = styled.div<{ $isCrossSell: boolean }>`
	padding: ${({ $isCrossSell }) =>
		$isCrossSell ? '1.25rem 0 0' : '1rem 0 0'};
`;

const Text = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
`;

const RnplText = styled(Text)`
	color: rgba(2, 129, 156, 1);
`;

const Layout = styled.div<{ $addBottomSpacing?: boolean }>`
	display: flex;
	justify-content: space-between;
	${({ $addBottomSpacing }) => $addBottomSpacing && 'padding-bottom: 1rem'};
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

const RnplContainer = styled.div`
	padding: 1rem 0 0;
	border-top: 1px solid rgba(226, 226, 226, 1);
`;

export const BillableCurrencyBanner = ({
	id,
	isCrossSell = false,
	shouldTrackHomeCurrencyExperiment,
}: {
	id: string;
	isCrossSell?: boolean;
	shouldTrackHomeCurrencyExperiment?: boolean;
}) => {
	const { billableCurrency, currency, billablePriceAsString } =
		useBreakupContext({ id });

	const { hsid, currencyMap, userCurrencyCode } = useSelector(
		(state: any) => ({
			hsid: getSandboxID(state),
			currencyMap: getCurrenciesMap(state),
			userCurrencyCode: state?.currencies?.locationCurrencyCode,
		}),
	);

	const shouldShowHomeCurrencyExperiment =
		shouldTrackHomeCurrencyExperiment &&
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.HOME_CURRENCY_EXPERIMENT,
			hsid,
			true,
		) === VARIANTS.TREATMENT;
	const userCurrency = currencyMap?.[userCurrencyCode];

	const getMessage = (message: string | null) => (
		<Conversion $isCrossSell={isCrossSell}>
			<CoversionLayout>
				<Info />
				<TextG3
					$allowOverflow
					data-qa-marker='ot-currency-charged-banner'
				>
					{message}
				</TextG3>
			</CoversionLayout>
		</Conversion>
	);

	return (
		<>
			<Conditional
				if={
					!shouldShowHomeCurrencyExperiment &&
					billableCurrency?.code !== currency?.code
				}
			>
				{getMessage(
					billableCurrency
						? strings.formatString(
								strings.MWEB_CHECKOUT_PAGE
									.BILLABLE_CURRENCY_WARNING,
								`${billableCurrency?.currencyName} (${billableCurrency?.code})`,
								billablePriceAsString,
						  )
						: null,
				)}
			</Conditional>
			<Conditional
				if={
					shouldShowHomeCurrencyExperiment &&
					currency?.code !== userCurrencyCode
				}
			>
				<BillableAmount
					userCurrency={userCurrencyCode}
					id={id}
					shouldTrack={false}
				>
					{price => (
						<>
							{getMessage(
								strings.formatString(
									strings.CP_BILLABLE.DESCRIPTION,
									<b>{`${userCurrency?.currencyName} (${userCurrencyCode})`}</b>,
									<b>{price}</b>,
								),
							)}
						</>
					)}
				</BillableAmount>
			</Conditional>
		</>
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
	tourPriceAsString,
	isAddOn = false,
	shouldTrackHomeCurrencyExperiment,
	isReserveNowPayLaterDisabled,
	isReserveNowPayLaterSelected,
}: {
	id: string;
	isTourTotalPayableVisible?: boolean;
	isBillableCurrencyBannerVisible?: boolean;
	isInView: boolean;
	isOverflowing: boolean;
	totalPayableRef: MutableRefObject<HTMLDivElement | null>;
	onPriceDetailsCallback: () => void;
	tourPriceAsString?: string;
	isAddOn?: boolean;
	shouldTrackHomeCurrencyExperiment?: boolean;
	isReserveNowPayLaterDisabled?: boolean;
	isReserveNowPayLaterSelected?: boolean;
}) => {
	const { priceAsString } = useBreakupContext({ id });
	const { selectedTourId } = useSelector(state => ({
		selectedTourId: getSelectedTourId(state, id),
	}));
	const { pricePayableToday } = useRnpl();

	const renderReserveNowPayLater =
		isReserveNowPayLaterSelected && !isReserveNowPayLaterDisabled;

	return (
		<>
			<Container $isAddOn={isAddOn} ref={totalPayableRef}>
				<Layout $addBottomSpacing={renderReserveNowPayLater}>
					<Text data-qa-marker='ot-total-payable-text'>
						{strings.CP_TOTAL_PAYABLE}
					</Text>
					<Text>
						{isTourTotalPayableVisible && selectedTourId
							? tourPriceAsString
							: priceAsString}
					</Text>
				</Layout>
				<Conditional if={renderReserveNowPayLater}>
					<RnplContainer>
						<Layout>
							<RnplText>
								{strings.RESERVE_NOW_PAY_LATER.PAYABLE_TODAY}
							</RnplText>
							<RnplText>{pricePayableToday}</RnplText>
						</Layout>
					</RnplContainer>
				</Conditional>
				<Conditional if={isBillableCurrencyBannerVisible}>
					<BillableCurrencyBanner
						id={id}
						shouldTrackHomeCurrencyExperiment={
							shouldTrackHomeCurrencyExperiment
						}
					/>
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
