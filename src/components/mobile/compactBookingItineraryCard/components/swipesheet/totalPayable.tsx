import type { MutableRefObject } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { CurrencyChangeInfo } from 'Components/common/currencyChangeInfo';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { Info } from 'Assets/svg/checkout/Info';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useItineraryInfo } from 'Hooks/useItineararyInfo';
import { getSelectedTourId } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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
	isPayLater = false,
}: {
	id: string;
	isCrossSell?: boolean;
	isPayLater?: boolean;
}) => {
	const intl = useIntlAdapter();
	const {
		billableCurrency,
		currency,
		billablePriceAsString,
		userBillableCurrencyCode,
		userBillablePriceAsString,
		userBillableCurrency,
	} = useBreakupContext({ id });

	const showUserBillableCurrency =
		currency?.code !== userBillableCurrencyCode;

	let message = null;

	if (showUserBillableCurrency && userBillableCurrency) {
		message = isPayLater
			? intl.formatMessage(
					'RESERVE_NOW_PAY_LATER.BILLABLE_CURRENCY_WARNING',
					`${userBillableCurrency?.currencyName} (${userBillableCurrencyCode})`,
					userBillablePriceAsString,
			  )
			: intl.formatMessage(
					'MWEB_CHECKOUT_PAGE.BILLABLE_CURRENCY_WARNING',
					`${userBillableCurrency?.currencyName} (${userBillableCurrencyCode})`,
					userBillablePriceAsString,
			  );
	} else if (billableCurrency?.code !== currency?.code && billableCurrency) {
		message = isPayLater
			? intl.formatMessage(
					'RESERVE_NOW_PAY_LATER.BILLABLE_CURRENCY_WARNING',
					`${billableCurrency?.currencyName} (${billableCurrency?.code})`,
					billablePriceAsString,
			  )
			: intl.formatMessage(
					'MWEB_CHECKOUT_PAGE.BILLABLE_CURRENCY_WARNING',
					`${billableCurrency?.currencyName} (${billableCurrency?.code})`,
					billablePriceAsString,
			  );
	}

	return (
		<Conditional if={message}>
			<Conversion $isCrossSell={isCrossSell}>
				<CoversionLayout>
					<Info />
					<TextG3
						$allowOverflow
						$removeBottomPadding
						data-qa-marker='ot-currency-charged-banner'
					>
						{message}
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
	tourPriceAsString,
	isAddOn = false,
	isReserveNowPayLaterDisabled,
	isReserveNowPayLaterSelected,
	isPaymentPage = false,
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
	isReserveNowPayLaterDisabled?: boolean;
	isReserveNowPayLaterSelected?: boolean;
	isPaymentPage?: boolean;
}) => {
	const intl = useIntlAdapter();
	const { priceAsString: breakupPriceAsString } = useBreakupContext({ id });
	const { selectedTourId } = useAppSelector(state => ({
		selectedTourId: getSelectedTourId(state, id),
	}));
	const { pricePayableToday } = useRnpl();
	const { pricePayableAsString: itineraryPricePayableAsString } =
		useItineraryInfo({ id });
	const priceAsString = isPaymentPage
		? itineraryPricePayableAsString
		: breakupPriceAsString;

	const renderReserveNowPayLater =
		isReserveNowPayLaterSelected && !isReserveNowPayLaterDisabled;

	return (
		<>
			<Container $isAddOn={isAddOn} ref={totalPayableRef}>
				<Layout $addBottomSpacing={renderReserveNowPayLater}>
					<Box>
						<Text data-qa-marker='ot-total-payable-text'>
							{intl.t('CP_TOTAL_PAYABLE')}
						</Text>
						<Conditional
							if={!renderReserveNowPayLater && !isPaymentPage}
						>
							<CurrencyChangeInfo
								id={id}
								containerStyles={css({
									marginTop: 'space.4',
								})}
								infoIconProps={{
									shouldShowInfoIcon: false,
								}}
							/>
						</Conditional>
					</Box>
					<Text>
						{isTourTotalPayableVisible && selectedTourId
							? tourPriceAsString
							: priceAsString}
					</Text>
				</Layout>
				<Conditional if={renderReserveNowPayLater && !isPaymentPage}>
					<RnplContainer>
						<Layout>
							<RnplText data-qa-marker='rnpl-checkout-payable-today-bottom'>
								{intl.t('RESERVE_NOW_PAY_LATER.PAYABLE_TODAY')}
							</RnplText>
							<RnplText data-qa-marker='rnpl-checkout-payable-today-price-bottom'>
								{pricePayableToday}
							</RnplText>
						</Layout>
					</RnplContainer>
				</Conditional>
				<Conditional if={isBillableCurrencyBannerVisible}>
					<BillableCurrencyBanner
						id={id}
						isPayLater={renderReserveNowPayLater}
					/>
				</Conditional>
			</Container>
			<Conditional if={isOverflowing && !isInView}>
				<OverflowTotalPayable
					id={id}
					elRefToHighlight={totalPayableRef}
					onPriceDetailsCallback={onPriceDetailsCallback}
					isPaymentPage={isPaymentPage}
				/>
			</Conditional>
		</>
	);
};
