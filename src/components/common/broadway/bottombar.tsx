import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import { getBroadwayVariantPrice } from 'Utils/bookingFlowUtils';
import { getTotalPassengersFromBooking } from 'Utils/bookingUtils';
import { getHumanReadableDate, getHumanReadableTime } from 'Utils/dateUtils';
import { truncateText } from 'Utils/stringUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BottomBarContainer = styled.div`
	position: fixed;
	bottom: 0;
	left: 0;
	z-index: 100;
	background: ${colors.WHITE};
	width: 100vw;
	box-shadow: 0 -2px 12px 0 #5454541a;
	padding: 1.25rem;
`;

const TitleContainer = styled.div`
	h6 {
		padding: 0;
		margin: 0;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const SubtextContainer = styled.div`
	display: flex;
	align-items: center;
	gap: 12px;
	margin-top: 0.375rem;
	.dot {
		height: 0.25rem;
		width: 0.25rem;
		border-radius: 50%;
		margin-top: 4px;
		background: ${colors.GREY['E2']};
	}
	span {
		margin: 0;
		padding: 0;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

const SelectionContainer = styled.div`
	display: flex;
	gap: 24px;
	align-items: flex-end;
	.button-wrapper {
		min-width: 16.31rem;
	}
	.pricing {
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		gap: 4px;
		text-align: right;
		.price-label {
			margin: 0;
			padding: 0;
			flex-shrink: 0;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}
		.pricing-value {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}
`;

const ContentContainer = styled.div`
	width: 100%;
	max-width: 75rem;
	margin: 0 auto;
	display: flex;
	justify-content: space-between;
`;

const BroadwayBottombar = ({
	booking,
	pricing,
	ctaClickHandler,
	lang,
}: any) => {
	const { selectedVariantId, selectedTourId, selectedDate, selectedTime } =
		booking;
	const { name } = pricing.tourMap[selectedTourId][0] ?? {};
	const pax = getTotalPassengersFromBooking(booking);

	const variantPrice = selectedVariantId
		? getBroadwayVariantPrice({
				booking,
				pricing,
				lang,
		  })
		: 0;

	return (
		<BottomBarContainer>
			<ContentContainer>
				<TitleContainer>
					<h6 data-qa-marker='broadway-bottombar-tour-name'>
						{truncateText(name, 56)}
					</h6>
					<SubtextContainer>
						<span data-qa-marker='broadway-bottombar-tour-date'>
							{getHumanReadableDate(selectedDate)}
						</span>
						<div className='dot' />
						<span data-qa-marker='broadway-bottombar-tour-time'>
							{getHumanReadableTime(selectedTime)}
						</span>
					</SubtextContainer>
				</TitleContainer>
				<SelectionContainer>
					<div className='pricing'>
						<span
							data-qa-marker='broadway-bottombar-tour-pax'
							className='price-label'
						>
							{strings.formatString(
								pax > 1
									? strings.TOTAL_PAX_BROADWAY.PLURAL
									: strings.TOTAL_PAX_BROADWAY.SINGULAR,
								pax,
							)}
						</span>
						<div
							data-qa-marker='broadway-bottombar-tour-price'
							className='pricing-value'
						>
							{variantPrice}
						</div>
					</div>
					<div className='button-wrapper'>
						<Button
							as='button'
							onClick={ctaClickHandler}
							primaryText={
								strings.BROADWAY_SELECT.BUTTON_GET_SEATS
							}
							size='medium'
							state='default'
							btnType='primary'
							variant='primary'
							data-qa-marker='broadway-get-seats-button'
							data-qa-id='broadway-get-seats-button'
						/>
					</div>
				</SelectionContainer>
			</ContentContainer>
		</BottomBarContainer>
	);
};

export default BroadwayBottombar;
