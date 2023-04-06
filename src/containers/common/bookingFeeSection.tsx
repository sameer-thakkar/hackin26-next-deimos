import React from 'react';
import AnimateHeight from 'react-animate-height';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { HelpIcon } from 'Assets/svg/header/HelpIcon';
import { ChevronDownSvg } from 'Assets/svg/productPage';

import { getBookingPriceBreakupList } from 'Utils/breakupUtils';
import { formatPrice, truncateWithEllipsis } from 'Utils/gen';
import { getTour } from 'Utils/pricingUtils';
import { getBreakup, getPricing, getProduct } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BreakupContainer = styled.div`
	margin: 1.2rem -16px 0;

	@media (max-width: 768px) {
		margin-top: 0;
	}
`;

const BreakupRow = styled.div`
	display: flex;
	justify-content: space-between;
	cursor: pointer;
	padding: 0 1.6rem;
`;

const TotalFeeBreakup = styled.div`
	display: grid;
	grid-template-columns: auto 1rem;
	grid-gap: 0.8rem;
	align-items: center;
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

	svg {
		height: 1rem;
		width: 1rem;
		margin-top: 0.3rem;
		stroke-width: 0.2rem;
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
	grid-row-gap: 1.2rem;
	margin: 2rem 0;
	padding: 0 1.6rem;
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
	padding: 1.6rem;
	display: grid;
	grid-template-columns: auto auto;
	background: ${colors.GREY['F8']};
	color: ${colors.GREY['88']};
	grid-column-gap: 0.8rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	margin-bottom: 1.6rem;

	svg {
		height: 1.6rem;
		width: 1.6rem;
	}
`;

const SeparatorLine = styled.div`
	border-top: 1px solid ${colors.GREY['E2']};
	margin: 2.4rem 0 1.6rem;
`;

const BookingFeeSection = ({ breakup, currency, pricing }: any) => {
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
						{strings.CP_BREAKUP_SECTION_TYPES.FEES}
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
						{strings.EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_TEXT}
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
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const breakup = getBreakup(state, id);
	const pricing = getPricing(state, id);
	const currency = product?.currency;
	return {
		breakup,
		currency,
		pricing,
	};
};

export default withRouter(connect(mapStateToProps, null)(BookingFeeSection));
