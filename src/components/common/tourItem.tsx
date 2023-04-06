import React from 'react';
import ReactMarkdown from 'react-markdown';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import htmlParser from 'react-markdown/plugins/html-parser';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel, TextBlock } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import PriceBlock from 'Components/common/priceBlock';
import TourSchedule from 'Components/desktop/tourSchedule';

import { InfoIcon, TickSvg } from 'Assets/svg/selectScreen';

import useOnScreen from 'Hooks/useOnScreen';
import useWindowSize from 'Hooks/useWindowSize';
import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType, isFlexiStart } from 'Utils/bookingFlowUtils';
import { getListingPrice } from 'Utils/pricingUtils';
import {
	getPricing,
	getProduct,
	getSelectedVariantId,
	getTourOrdering,
	isDigitalExperienceCity as isDigitalExperienceCityfromStateUtils,
} from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TourItemWrapper = styled.div`
	padding: 1.6rem;
	position: relative;
	box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 0.8rem;
	display: grid;
	grid-template-rows: 1fr var(--tour-card-height, auto);
	grid-row-gap: 1.6rem;
	align-content: start;
	&.default-auto-height {
		grid-template-rows: 1fr auto;
	}
`;

const PriceWrapper = styled.div<{ isAvailable?: boolean }>`
	${({ isAvailable }) => (isAvailable ? `` : `filter: grayscale(1);`)};
	.tour-scratch-price {
		color: ${colors.GREY_DS.G4};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	}
	.tour-price {
		color: ${({ isAvailable }) =>
			isAvailable ? colors.GREY_DS.G2 : colors.GREY_DS.G4};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

const Button = styled.button`
	padding: 1rem 1rem;
	border: 0.1rem solid
		${props =>
			(props as any).selected ? colors.PURPS_LEVEL[10] : colors.PURPS};
	border-radius: 4px;
	cursor: pointer;
	background-color: ${props =>
		(props as any).selected ? colors.PURPS_LEVEL[10] : colors.WHITE};
	color: ${colors.PURPS};
	text-align: center;
	display: grid;
	grid-column-gap: 0.4rem;
	grid-auto-flow: column;
	justify-content: center;
	align-items: center;

	@media (min-width: 768px) {
		&:hover {
			background-color: ${colors.PURPS_LEVEL[10]};
			color: ${colors.PURPS};
		}
	}

	&:disabled {
		background-color: ${colors.GREY_DS.G7};
		color: ${colors.GREY_DS.G4a};
		border-color: ${colors.GREY_DS.G7};
	}

	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
		text-transform: capitalize;
		border: none;
	}

	.tick-svg {
		width: 1.6rem;
		height: 1.6rem;
		display: ${props => ((props as any).selected ? 'initial' : 'none')};

		path {
			stroke: ${colors.PURPS};
		}
	}
`;

const Content = styled.div`
	border-top: 0.1rem dashed ${colors.GREY_DS.G6};
	margin-top: -0.4rem;
	padding-top: 1.2rem;
	color: ${colors.GREY_DS.G3};

	ul {
		list-style: inherit;
		margin-left: 1.6rem;

		li {
			margin-bottom: 0.8rem;
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};

			::marker {
				font-size: 1.4rem;
				color: ${colors.GREY_DS.G2};
			}

			li {
				margin-top: 0.4rem;
				margin-bottom: 0;
				list-style: '-  ';
			}
		}

		li:last-child {
			margin-bottom: 0;
		}
	}

	&& > *,
	&& a {
		${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};
	}

	&& a {
		text-decoration: underline;
	}

	p {
		display: none; //only render lists + nested lists; paras are not allowed
	}
`;

const SoldoutText = styled.div`
	color: ${colors.GREY_DS.G2};
	text-transform: capitalize;
	margin-bottom: -0.4rem;
`;

const ClosestAvailableCTA = styled.div`
	cursor: pointer;
	display: grid;
	grid-template-columns: auto auto;
	grid-column-gap: 0.4rem;
	align-items: center;
	justify-content: left;
	color: ${colors.PEACHY_ORANGE};
	svg {
		height: 1.6rem;
		width: 1.6rem;
		path {
			stroke: ${colors.PEACHY_ORANGE};
		}
	}
`;

const CardHead = styled.div`
	display: grid;
	grid-row-gap: 1.6rem;
	grid-template-rows: auto auto 1fr;
`;

const PriceCTAWrapper = styled.div`
	display: grid;
	grid-row-gap: 1.6rem;
	align-self: end;
`;

const Body = styled.div`
	grid-row-gap: 1.6rem;
	display: grid;
	align-items: start;
	height: max-content;
`;

const TourItemElements = ({
	id,
	selectedDate,
	setClosestAvailableDate,
	closestAvailable,
	onClosestAvailableClick,
	tour,
	isAvailable,
	inventory,
	currency,
	inventoryStructure,
	isDigitalExperienceCity,
	tourId,
	variantId,
	onTourItemClick,
	selectedVariantId,
	hasOtherPrices,
	scheduleInventory,
	pricing,
	tourOrdering,
	isOpenDated,
	product,
}: any) => {
	const { variantInfo, variantName: name } = tour || {};
	const emptyLinesTrimmedVariantInfo = variantInfo?.replace(
		/^\s*[\r\n]/gm,
		'',
	);
	const finalVariantInfo = emptyLinesTrimmedVariantInfo
		?.trim()
		?.startsWith('<li>')
		? `<ul>${emptyLinesTrimmedVariantInfo}</ul>`
		: emptyLinesTrimmedVariantInfo;
	const isFlexi = isFlexiStart(tour);
	const contentRef = React.useRef(null);
	const tourItemRef = React.useRef(null);
	const { width: windowWidth } = useWindowSize();
	const isSelected = selectedVariantId === variantId;
	const showClosestAvailable =
		!isAvailable && !isOpenDated && closestAvailable?.closestAvailableDate;
	const [isVisibilityTracked, setTrackVisibility] = React.useState(false);

	const isOnScreen = useOnScreen({ ref: tourItemRef });

	React.useEffect(() => {
		// this effect sets the content height across all cards, to make
		// all cards consistent. at the time, i exhausted all CSS only methods.
		// default-auto-height className ensures clientHeight calculated is not contentHeight from prev render.
		if (typeof window === 'undefined' || !tourItemRef?.current) return;
		(tourItemRef?.current as any)?.classList?.add('default-auto-height');
		const prevMaxHeight =
			parseFloat(
				document.documentElement.style.getPropertyValue(
					'--tour-card-height',
				),
			) || 0;
		const currentHeight = (contentRef?.current as any)?.clientHeight;
		if (currentHeight > prevMaxHeight)
			document.documentElement.style.setProperty(
				'--tour-card-height',
				`${currentHeight}px`,
			);
		(tourItemRef?.current as any)?.classList?.remove('default-auto-height');
	}, [contentRef, windowWidth, selectedDate]);

	React.useEffect(() => {
		if (!isVisibilityTracked && isOnScreen) {
			trackEvent({
				eventName: 'Tour Card Visible',
				[ANALYTICS_PROPERTIES.TID]: tourId,
				[ANALYTICS_PROPERTIES.VID]: variantId,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(
					pricing,
					product,
				),
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.RANKING]:
					tourOrdering?.indexOf(tourId) + 1,
			});
			setTrackVisibility(true);
		}
	}, [isOnScreen]);

	const onTourSelect = () => {
		if (isAvailable) {
			const { startDate, startTime } = inventory;
			if (isSelected) {
				onTourItemClick(null, null, startDate);
			} else {
				onTourItemClick(tourId, variantId, startDate, startTime);
			}
		}
	};

	// Clicking on the non-available tour will set the closest available date and time
	// @ts-expect-error TS(6133): 'isFlexi' is declared but its value is never read.
	const handleNonAvailableTour = isFlexi => {
		const { closestAvailableStrDate } = closestAvailable;
		trackEvent({
			eventName: 'Next Availability Clicked',
			tourGroupId: id,
		});
		onClosestAvailableClick();
		if (selectedDate !== closestAvailableStrDate)
			setClosestAvailableDate({ id, date: closestAvailableStrDate });
	};

	return (
		// @ts-expect-error TS(2769): No overload matches this call.
		<TourItemWrapper isAvailable={isAvailable} ref={tourItemRef}>
			<CardHead>
				<TextBlock
					className='block'
					typeSetLabel={TYPE_LABELS.HEADING_SMALL}
				>
					{name}
				</TextBlock>

				<div className='descriptors'>
					<TourSchedule
						// @ts-expect-error TS(2322): Type '{ showTimezone: any; inventoryStructure: any... Remove this comment to see the full error message
						showTimezone={isDigitalExperienceCity}
						inventoryStructure={inventoryStructure}
						tour={tour}
						inventory={scheduleInventory}
					/>
				</div>

				<PriceCTAWrapper>
					<PriceWrapper isAvailable={isAvailable}>
						{/* @ts-expect-error TS(2786): 'PriceBlock' cannot be used as a JSX component. */}
						<PriceBlock
							listingPrice={getListingPrice(
								inventory,
								currency,
								hasOtherPrices,
							)}
							showSavings
							// @ts-expect-error TS(2740): Type 'Element' is missing the following properties... Remove this comment to see the full error message
							noPriceFallback={
								<SoldoutText>
									<TextBlock
										className='block'
										typeSetLabel={TYPE_LABELS.HEADING_XS}
									>
										{strings.CMN_SOLD_OUT?.toLowerCase()}
									</TextBlock>
								</SoldoutText>
							}
						/>
					</PriceWrapper>

					<Button
						selected={isAvailable && isSelected}
						disabled={!isAvailable}
						// @ts-expect-error TS(2769): No overload matches this call.
						onClick={isAvailable ? onTourSelect : null}
					>
						<TickSvg className='tick-svg' />
						<span className='select-text'>
							{isAvailable
								? isSelected
									? strings.SELECTED
									: strings.CMN_SELECT?.toLowerCase()
								: strings.NOT_AVAILABLE}
						</span>
					</Button>
				</PriceCTAWrapper>
			</CardHead>
			<Body ref={contentRef}>
				<Conditional if={showClosestAvailable}>
					<ClosestAvailableCTA
						onClick={() => handleNonAvailableTour(isFlexi)}
					>
						<InfoIcon />
						<TextBlock
							as='span'
							color={colors.PEACHY_ORANGE}
							className='block'
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL_HEAVY}
						>
							{`${
								closestAvailable?.isFutureDate
									? strings.NEXT_AVAILABLE
									: strings.PREV_AVAILABLE
							} ${closestAvailable?.closestAvailableDate}`}
						</TextBlock>
					</ClosestAvailableCTA>
				</Conditional>

				<Conditional if={finalVariantInfo}>
					<Content>
						<ReactMarkdown
							escapeHtml={false}
							astPlugins={[htmlParser()]}
							source={finalVariantInfo}
							linkTarget='_blank'
						/>
					</Content>
				</Conditional>
			</Body>
		</TourItemWrapper>
	);
};

TourItemElements.PropTypes = {
	id: PropTypes.string,
	tour: PropTypes.object,
	inventory: PropTypes.object, // can be null also
	isAvailable: PropTypes.bool.isRequired,
	tourId: PropTypes.string.isRequired,
	variantId: PropTypes.string.isRequired,
	closestAvailable: PropTypes.object,
	currency: PropTypes.object.isRequired,
	onTourItemClick: PropTypes.func.isRequired,
	selectedDate: PropTypes.string.isRequired,
	selectedTime: PropTypes.string.isRequired,
	setClosestAvailableTime: PropTypes.func,
	setClosestAvailableDate: PropTypes.func,
	isSelected: PropTypes.bool,
	isOpenDated: PropTypes.bool,
};

const mapStateToProps = (state: any, ownProps: any) => {
	const selectedVariantId = getSelectedVariantId(state, ownProps.id);
	const isDigitalExperienceCity =
		isDigitalExperienceCityfromStateUtils(state);
	const pricing = getPricing(state, ownProps.id);
	const product = getProduct(state, ownProps.id);
	const tourOrdering = getTourOrdering(state, ownProps.id);

	return {
		selectedVariantId,
		isDigitalExperienceCity,
		pricing,
		product,
		tourOrdering,
	};
};

const TourItem = connect(mapStateToProps, null)(TourItemElements);

export default TourItem;
