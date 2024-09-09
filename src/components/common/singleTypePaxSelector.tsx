import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getDefaultPaxType } from 'Utils/bookingFlowUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import TYPE_LABELS from 'Static/typography/labels';

const PaxSelectorWrapper = styled.div<{ isDesktop?: boolean }>`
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
`;

const PaxWrapper = styled.div<{ isDesktop: boolean; addBottomMargin: boolean }>`
	padding: 0.8125rem;
	${({ isDesktop, addBottomMargin }) =>
		getRemValuesForStyling(
			{
				width: isDesktop ? 64 : 89,
				height: isDesktop ? 80 : 56,
				'margin-right': isDesktop ? 24 : 16,
				'margin-bottom': addBottomMargin && !isDesktop ? 12 : 0,
			},
			isDesktop,
		)}
	${({ isDesktop }) =>
		!isDesktop &&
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
	
	border: ${props => ((props as any).isActive ? 'none' : '1px solid #e2e2e2')};
	border-radius: 0.25rem;
	cursor: pointer;
	background-color: ${props =>
		(props as any).isActive ? '#F3E9FF;' : '#ffffff'};
	position: relative;
	span {
		color: ${props => ((props as any).isActive ? '#8000FF' : '#444444')};
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		${({ isDesktop }) =>
			isDesktop
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)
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
}: any) => {
	const { selectionMap, groupSize } = booking;
	const defaultPaxType = React.useMemo(() => getDefaultPaxType(pricing), []);
	const selectedPax = selectionMap?.[defaultPaxType];

	const handleClick = (paxNum: any) => {
		const updatedSelectionMap = {
			...selectionMap,
			[defaultPaxType]: paxNum,
		};
		onPeopleChange({
			id,
			pricing,
			people: { selectionMap: updatedSelectionMap, groupSize },
		});
		if (broadwayClick) {
			const { handleDateSelection, nextStep } = broadwayClick;
			handleDateSelection(nextStep);
		}
	};

	return (
		<PaxSelectorWrapper isDesktop={isDesktop}>
			{/* @ts-expect-error TS(2802): Type 'IterableIterator<number>' can only be iterat... Remove this comment to see the full error message */}
			{[...Array(maxPax).keys()].map(num => (
				<PaxWrapper
					key={num}
					onClick={() => handleClick(num + 1)}
					// @ts-expect-error TS(2769): No overload matches this call.
					isActive={selectedPax === num + 1}
					isDesktop={isDesktop}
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
