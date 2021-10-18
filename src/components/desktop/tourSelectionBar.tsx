import React from 'react';
import moment from 'moment';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { animateScroll as reactScroll } from 'react-scroll';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TYPE_LABELS from 'Static/typography/labels';
import { TextBlock, getFontDetailsByLabel } from '@headout/aer';
import { getPricing, getProduct } from 'Utils/stateUtils';

const TourSelectionBarWrapper = styled.div`
	width: 100%;
	align-items: center;
	padding: 1.6rem 0;
	border-top: 1px solid ${colors.GREY_DS.G7};
	border-bottom: 1px solid ${colors.GREY_DS.G7};
	max-width: 79.3rem;
	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 99.125rem;
	}
	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 88.11rem;
	}
`;

const BarContent = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: space-between;
	margin: 0 auto;
`;

const SelectionDetails = styled.div`
	display: grid;
	grid-row-gap: 0.4rem;
	justify-self: end;
	align-self: center;
	padding: 0 2rem 0 0;
	max-width: 40rem;

	.tour-name {
		color: ${colors.GREY['44']};
	}
`;

const Button = styled.div`
	background-color: ${colors.PURPS};
	display: flex;
	padding: 1.2rem 5rem;
	height: fit-content;
	align-self: center;
	text-align: center;
	border-radius: 0.8rem;
	cursor: pointer;

	.button-text {
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	}
`;

const TourSelectionBarElements = ({
	tourName,
	tourGroupName,
	selectedTourId,
	selectedDate,
	selectedTime,
	onClick,
	isSelectionValid,
	isSingleTour,
	isSingleTime,
}) => {
	const containerRef = React.useRef(null);

	const scrollToCenter = React.useCallback(() => {
		const containerEl = containerRef?.current;
		if (!containerEl) return;
		const containerRect = containerEl.getBoundingClientRect();
		const scrollTopDistance = window?.scrollY + containerRect.top;
		const screenCenterDistance = window?.innerHeight / 2;
		const elementHeight = containerRect.height;
		const scrollPosition =
			scrollTopDistance - screenCenterDistance + elementHeight;

		if (elementHeight > 0) reactScroll.scrollTo(scrollPosition);
	}, []);

	React.useEffect(() => {
		// Scroll into view in case single time experience
		if (isSingleTime) {
			scrollToCenter();
		}
	}, [isSingleTime, selectedTourId, scrollToCenter]);

	if (!selectedDate || !selectedTime || !selectedTourId || !isSelectionValid)
		return null;
	const momentDate = moment(selectedDate);
	const momentTime = moment(selectedTime, 'HH:mm:ss');

	return (
		<TourSelectionBarWrapper ref={containerRef}>
			<BarContent>
				<SelectionDetails>
					<TextBlock
						typeSetLabel={TYPE_LABELS.SUBHEADING_LARGE}
						className='block tour-name'
					>
						{isSingleTour ? tourGroupName : tourName}
					</TextBlock>
					<TextBlock
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
						className='block date-time'
					>
						{momentDate.isValid()
							? momentDate.format('MMM DD')
							: null}
						{momentTime.isValid()
							? momentTime.format(', hh:mm A')
							: null}
					</TextBlock>
				</SelectionDetails>

				<Button onClick={onClick}>
					<LSpan className='button-text'>{strings.NEXT}</LSpan>
				</Button>
			</BarContent>
		</TourSelectionBarWrapper>
	);
};

TourSelectionBarElements.propTypes = {
	tourName: PropTypes.string,
	product: PropTypes.object,
	onClick: PropTypes.func,
};

const mapStateToProps = (state, ownProps) => {
	const { id, selectedTourId, selectedDate } = ownProps;
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	const { name: tourGroupName } = product;
	const { tourMap } = pricing;
	const tourName = tourMap
		.get(String(selectedTourId))
		?.first()
		?.get('variantName');
	const isSelectionValid = pricing.getIn([
		'inventoryMapByTourDate',
		selectedTourId,
		selectedDate,
	])?.size;

	return {
		tourName,
		tourGroupName,
		isSelectionValid,
	};
};

const TourSelectionBar = connect(
	mapStateToProps,
	null,
)(TourSelectionBarElements);

export default TourSelectionBar;
