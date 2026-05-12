import type { MutableRefObject } from 'react';
import { CurrencyDecisionSource } from 'src/types/booking';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { getBillableCurrencyMessageAndDescription } from 'Components/desktop/bookingItineraryCard/components/billableCurrencyUtil';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import { useDelay } from 'Hooks/useDelay';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Container = styled.div<{ $renderEl: boolean }>`
	position: sticky;
	bottom: 0;
	width: 100vw;
	margin-left: -1rem;
	margin-right: -1rem;
	opacity: ${({ $renderEl }) => ($renderEl ? '1' : '0')};
	transition: opacity 250ms ease-in-out;
`;

const Layout = styled.div`
	background-color: ${colors.WHITE};
	padding: 1rem;
	display: flex;
	justify-content: space-between;
`;

const Heading = styled.header`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	color: ${colors.GREY_DS.G2};
`;

const TooltipText = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	text-decoration: underline;
	color: ${colors.GREY_DS.G4};
`;

const PriceBlock = styled.div`
	text-align: right;
`;

const BlendedBackground = styled.div`
	background: linear-gradient(
		349deg,
		#fff 11.99%,
		rgba(255, 255, 255, 0) 139.06%
	);
	width: 100%;
	height: 1.3125rem;
`;

export const OverflowTotalPayable = ({
	elRefToHighlight,
	onPriceDetailsCallback,
	id,
	isPaymentPage,
}: {
	elRefToHighlight: MutableRefObject<HTMLDivElement | null>;
	onPriceDetailsCallback: () => void;
	id: string;
	isPaymentPage?: boolean;
}) => {
	const intl = useIntlAdapter();
	const {
		billableCurrency,
		billablePriceAsString,
		currency,
		userBillableCurrencyCode,
		userBillablePriceAsString,
		userBillableCurrency,
		userBillablePriceV2,
		isCardCurrencyChargeExperimentTreatment,
		priceAsString,
	} = useBreakupContext({ id });

	const { currencyName: billableCurrencyName, code: billableCurrencyCode } =
		billableCurrency ?? {};
	const { code: currencyCode } = currency ?? {};

	const showUserBillableCurrency = currencyCode !== userBillableCurrencyCode;

	const isCardCurrencyChargeEnabled =
		isCardCurrencyChargeExperimentTreatment &&
		userBillablePriceV2?.currencyDecisionSource ===
			CurrencyDecisionSource.USER_PAYMENT_CARD_COUNTRY;

	const { toolTipMessage: billableCurrencyInfo } =
		getBillableCurrencyMessageAndDescription({
			intl,
			showUserBillableCurrency,
			userBillableCurrency,
			userBillableCurrencyCode,
			userBillablePriceAsString,
			billableCurrency,
			billableCurrencyCode,
			billableCurrencyName,
			billablePriceAsString,
			userBillablePriceV2: userBillablePriceV2,
			isCardCurrencyChargeEnabled,
		});

	const animate = useDelay(50);

	return (
		<Container $renderEl={animate}>
			<BlendedBackground />
			<Layout>
				<Heading data-qa-marker='ot-total-payable-text'>
					{intl.t('CP_TOTAL_PAYABLE')}
				</Heading>
				<PriceBlock>
					<Heading>{priceAsString}</Heading>
					<Conditional
						if={
							billableCurrency?.code !== currency?.code &&
							!isPaymentPage
						}
					>
						<TooltipText
							onClick={() => {
								onPriceDetailsCallback();
								elRefToHighlight.current?.scrollIntoView({
									behavior: 'smooth',
								});
							}}
						>
							{billableCurrencyInfo}
						</TooltipText>
					</Conditional>
				</PriceBlock>
			</Layout>
		</Container>
	);
};
