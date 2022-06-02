import React from 'react';
import styled from 'styled-components';
import { getDefaultPaxType } from 'Utils/bookingFlowUtils';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';

const PaxSelectorWrapper = styled.div`
	display: flex;

	width: 100%;
	${({ isDesktop }) =>
		isDesktop
			? `
	padding: 0 0 2.8rem;
	justify-content: start;
	`
			: `
	padding: 0 2.8rem 2.8rem;
	justify-content: space-between;
	`}
`;

const PaxWrapper = styled.div`
	padding: 1.3rem;
	${({ isDesktop }) =>
		isDesktop
			? `
	width: 8rem;
	height: 10rem;
	margin-right:4.625rem;
	`
			: `
	width: 4.2rem;
	height: 4.8rem;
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
				: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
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
				>
					<span className='block'>{num + 1}</span>
				</PaxWrapper>
			))}
		</PaxSelectorWrapper>
	);
};

export default SingleTypePaxSelector;
