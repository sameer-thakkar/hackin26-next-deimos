import React from 'react';
import AnimateHeight from 'react-animate-height';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { HelpIcon } from 'Assets/svg/header/HelpIcon';
import { ChevronDownSvg } from 'Assets/svg/productPage';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getBookingPriceBreakupList } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import { getTour } from 'Utils/pricingUtils';
import {
	getBookingTgids,
	getBreakup,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BreakupContainer = styled.div`
	margin: 0.75rem -16px 0;

	@media (max-width: 768px) {
		margin-top: 0;
	}
`;

const BreakupRow = styled.div`
	display: flex;
	justify-content: space-between;
	cursor: pointer;
	padding: 0 1rem;
`;

const TotalFeeBreakup = styled.div`
	display: grid;
	grid-template-columns: auto 0.625rem;
	grid-gap: 0.5rem;
	align-items: center;
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

	svg {
		height: 0.625rem;
		width: 0.625rem;
		margin-top: 0.1875rem;
		stroke-width: 0.125rem;
		${({
			// @ts-expect-error TS(2339): Property 'isActive' does not exist on type 'Pick<D... Remove this comment to see the full error message
			isActive,
		}) => (isActive ? `transform: rotate(180deg);` : ``)}
	}
`;

const BreakupValue = styled.div`
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)};
`;

const DetailedBreakupWrapper = styled.div`
	display: grid;
	grid-row-gap: 0.75rem;
	margin: 1.25rem 0;
	padding: 0 1rem;
`;

const FeeBreakupWrapper = styled.div`
	display: grid;
	grid-template-columns: 1fr auto;
`;

const FeeBreakupLabel = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
`;

const FeeBreakupValue = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL)};
`;

const Disclaimer = styled.div`
	padding: 1rem;
	display: grid;
	grid-template-columns: auto auto;
	background: ${colors.GREY['F8']};
	color: ${colors.GREY['88']};
	grid-column-gap: 0.5rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	margin-bottom: 1rem;

	svg {
		height: 1rem;
		width: 1rem;
	}
`;

const SeparatorLine = styled.div`
	border-top: 1px solid ${colors.GREY['E2']};
	margin: 1.5rem 0 1rem;
`;

const BookingFeeSection = ({ breakup, currency, pricing }: any) => {
	const intl = useIntlAdapter();
	const [isBreakupActive, toggleBreakup] = React.useState(false);

	const breakupList = getBookingPriceBreakupList(breakup);
	if (!breakupList) return null;

	const tourFeesList = breakupList?.map((tourBreakup: any) => {
		const { pricePayableBreakup, tourId } = tourBreakup;
		const extraCharges = pricePayableBreakup?.find(
			(item: any) => item?.type === 'EXTRA_CHARGES',
		);
		const tour = getTour(pricing, tourId);

		return {
			tourId,
			extraCharges,
			tourName: tour?.variantName,
		};
	});

	const totalFees = tourFeesList.reduce(
		(acc: any, breakupItem: any) => acc + breakupItem.extraCharges?.value,
		0,
	);

	return (
		<Conditional if={totalFees > 0}>
			<BreakupContainer>
				<BreakupRow onClick={() => toggleBreakup(!isBreakupActive)}>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<TotalFeeBreakup isActive={isBreakupActive}>
						{intl.t('FEE_TYPES.FEE')}
						<ChevronDownSvg />
					</TotalFeeBreakup>
					<BreakupValue>
						{formatPrice(totalFees, currency)}
					</BreakupValue>
				</BreakupRow>
				<AnimateHeight
					duration={200}
					height={isBreakupActive ? 'auto' : 0}
				>
					<DetailedBreakupWrapper>
						{tourFeesList.map((breakupItem: any) => {
							const {
								extraCharges: {
									name: extraChargesName,
									value: extraChargesValue,
								},
								tourId,
							} = breakupItem;
							if (extraChargesValue === 0) return;
							return (
								<FeeBreakupWrapper key={tourId}>
									<FeeBreakupLabel>
										{extraChargesName} (
										{truncateWithEllipsis({
											text: breakupItem.tourName,
											limit: 25,
										})}
										)
									</FeeBreakupLabel>
									<FeeBreakupValue>
										{formatPrice(
											extraChargesValue,
											currency,
										)}
									</FeeBreakupValue>
								</FeeBreakupWrapper>
							);
						})}
					</DetailedBreakupWrapper>
					<Disclaimer>
						<HelpIcon className='helpIcon' />
						{intl.t('EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_TEXT')}
					</Disclaimer>
				</AnimateHeight>
			</BreakupContainer>

			<Conditional if={!isBreakupActive}>
				<SeparatorLine />
			</Conditional>
		</Conditional>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id: routeId } = ownProps.router.query;
	const id = routeId || ownProps.id || getBookingTgids(state)?.[0];
	const product = getProduct(state, id);
	const breakup = getBreakup(state);
	const pricing = getPricing(state, id);
	const currency = product?.currency;
	return {
		breakup,
		currency,
		pricing,
	};
};

const ConnectedBookingFeeSection = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	return <BookingFeeSection {...ownProps} {...stateProps} />;
};

export default withRouter(ConnectedBookingFeeSection) as React.ComponentType<{
	id?: string | number;
}>;
