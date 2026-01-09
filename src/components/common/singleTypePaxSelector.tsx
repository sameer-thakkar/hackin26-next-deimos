import React from 'react';
import { useDispatch } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { getDefaultPaxType } from 'Utils/bookingFlowUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

import TYPE_LABELS from 'Static/typography/labels';

const PaxSelectorWrapper = styled.div<{
	isDesktop?: boolean;
	isInCalendar?: boolean;
}>`
	display: flex;
	width: 100%;
	${({ isDesktop }) =>
		isDesktop
			? `
	justify-content: start;
	`
			: `
	flex-wrap:wrap;
	`}

	${({ isInCalendar }) => isInCalendar && `gap: 12px; flex-wrap:wrap;`}
`;

const PaxWrapper = styled.div<{
	isDesktop: boolean;
	addBottomMargin: boolean;
	isInCalendar: boolean;
}>`
	padding: 0.8125rem;
	${({ isDesktop, addBottomMargin, isInCalendar }) =>
		!isInCalendar &&
		getRemValuesForStyling(
			{
				width: isDesktop ? 64 : 89,
				height: isDesktop ? 80 : 56,
				'margin-right': isDesktop ? 24 : 16,
				'margin-bottom': addBottomMargin && !isDesktop ? 12 : 0,
			},
			isDesktop,
		)}
	${({ isDesktop, isInCalendar }) =>
		!isDesktop &&
		!isInCalendar &&
		`
		${getRemValuesForStyling({
			'margin-bottom': 12,
		})}
		&:nth-child(3n){
			margin-right:0;
		}
			@media (max-width: 375px) {
				&:nth-child(3n):not(:nth-child(6n)) {
					${getRemValuesForStyling({
						'margin-right': 16,
					})}

				&:nth-child(2n){
					margin-right:0;
				}

			}
		}
	`}

	border: ${props =>
		(props as any).isActive
			? `1px solid ${COLORS.BRAND_COLORS.PURPS}`
			: `1px solid ${COLORS.GRAY.G6}`};
	border-radius: 0.25rem;
	cursor: pointer;
	border-radius: 0.25rem;
	cursor: pointer;
	background-color: ${props =>
		(props as any).isActive
			? COLORS.PURPS_LEVEL[10]
			: COLORS.BRAND_COLORS.WHITE};
	position: relative;
	${({ isInCalendar, isDesktop }) =>
		isInCalendar &&
		`
    	flex: 1 1 calc(33.33% - 10px);
    	max-width: calc(33.33% - 10px);
    	height: ${isDesktop ? 52 : 40}px;
    	display: flex;
    	align-items: center;
    	justify-content: center;
    	border-radius: 8px;
    	font-size: 16px;
    	cursor: pointer;
  	`}

	span {
		color: ${props => ((props as any).isActive ? '#8000FF' : '#444444')};
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		${({ isDesktop }) =>
			isDesktop
				? getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)
				: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	}
`;

const SingleTypePaxSelector = ({
	id,
	pricing,
	booking,
	onPeopleChange,
	maxPax,
	broadwayClick,
	isDesktop,
	isInCalendar,
}: any) => {
	const { selectionMap, groupSize } = booking;
	const defaultPaxType = React.useMemo(() => getDefaultPaxType(pricing), []);
	const selectedPax = selectionMap?.[defaultPaxType];

	const dispatch = useDispatch();

	const handleClick = (paxNum: any) => {
		const updatedSelectionMap = {
			...selectionMap,
			[defaultPaxType]: paxNum,
		};
		const updatedBooking = {
			...booking,
			selectionMap: updatedSelectionMap,
		};
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap: updatedSelectionMap, groupSize },
			booking: updatedBooking,
		});
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
		if (broadwayClick) {
			const { handleDateSelection, nextStep } = broadwayClick;
			handleDateSelection(nextStep);
		}
	};

	return (
		<PaxSelectorWrapper isInCalendar={isInCalendar} isDesktop={isDesktop}>
			{/* @ts-expect-error TS(2802): Type 'IterableIterator<number>' can only be iterat... Remove this comment to see the full error message */}
			{[...Array(maxPax).keys()].map(num => (
				<PaxWrapper
					key={num}
					isInCalendar={isInCalendar}
					onClick={() => handleClick(num + 1)}
					// @ts-expect-error TS(2769): No overload matches this call.
					isActive={selectedPax === num + 1}
					isDesktop={isDesktop}
					data-qa-marker={`calendar-pax-selector-${num}`}
					addBottomMargin={
						// @ts-expect-error TS(2802): Type 'IterableIterator<number>' can only be iterat... Remove this comment to see the full error message
						!isDesktop && [...Array(maxPax).keys()].length - num > 3
					}
				>
					<span className='block'>{num + 1}</span>
				</PaxWrapper>
			))}
		</PaxSelectorWrapper>
	);
};

export default SingleTypePaxSelector;
