import React from 'react';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { getDefaultPaxType } from 'Utils/bookingFlowUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import TYPE_LABELS from 'Static/typography/labels';

const PaxSelectorWrapper = styled.div`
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

const PaxWrapper = styled.div`
	padding: 1.3rem;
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
		&:nth-child(3n){
			margin-right:0;
		}
	`}
	
	border: ${props => (props.isActive ? 'none' : '1px solid #e2e2e2')};
	border-radius: 0.4rem;
	cursor: pointer;
	background-color: ${props => (props.isActive ? '#F3E9FF;' : '#ffffff')};
	position: relative;
	span {
		color: ${props => (props.isActive ? '#8000FF' : '#444444')};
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
}) => {
	const { selectionMap, groupSize } = booking;
	const defaultPaxType = React.useMemo(() => getDefaultPaxType(pricing), []);
	const selectedPax = selectionMap?.[defaultPaxType];

	const handleClick = paxNum => {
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
			{[...Array(maxPax).keys()].map(num => (
				<PaxWrapper
					key={num}
					onClick={() => handleClick(num + 1)}
					isActive={selectedPax === num + 1}
					isDesktop={isDesktop}
					addBottomMargin={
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
