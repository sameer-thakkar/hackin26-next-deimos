import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';
import { animateScroll as reactScroll } from 'react-scroll';
import { getFontDetailsByLabel, TextBlock } from '@headout/aer';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import ValidityStrip from 'Components/common/validityStrip';
import DateListWrapper from 'Components/common/dateListWrapperRevamped';
import ImageModal from 'Components/desktop/imageModal';
import TimeListWrapper from 'Containers/desktop/timeListRevamped';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	getProduct,
	getSelectedTourId,
	isDiscountedFutureProductType,
} from 'Utils/stateUtils';
import {
	bookingFlowPush,
	getAnalyticsFlowType,
	getFirstAvailableTimeAcrossTours,
	getFirstSlotForSelectedTour,
	isFlexiTourInfo,
	isSingleDateProduct,
	isSingleTimeProduct,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import { getVariantList } from 'Utils/tourUtils';
import { getExitIntentPopupData } from 'Utils/exitIntentExperimentUtils';
import {
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import TourWrapper from './tourWrapperRevamped';
import { strings } from 'Constants/strings';
import { getAvailableInventory } from 'Utils/pricingUtils';
import { selectPageEvents } from 'Utils/bookingUtils';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import TourSelectionBar from 'Components/desktop/tourSelectionBar';
import { BOOKING_FLOW_STAGE, FLEXIBLE_START_TIME } from 'Constants/constants';
import { CloseMin, InfoIcon, PointFinger } from 'Assets/svg/selectScreen';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import moment from 'moment';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import { VARIANTS } from 'Constants/experiments';

const PaddingDiv = styled.div`
	height: 10em;
`;

const Section = styled.div`
	display: grid;
	grid-row-gap: 3.2rem;
	max-width: 79.3rem;
	&.hidden-element {
		display: none;
	}
	&:empty {
		display: none;
	}
	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 99.125rem;
	}
	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 88.11rem;
	}
`;

const SelectScreenWrapper = styled.div`
	display: grid;
	grid-row-gap: 6rem;
	max-width: 120rem;
	margin: 3.2rem auto;
`;

const TitlePillWrapper = styled.div`
	display: grid;
	align-items: center;
	grid-template-columns: auto auto;
	justify-content: left;
	column-gap: 1.2rem;
`;

const Pill = styled.div`
	border-radius: 3.6rem;
	display: grid;
	align-items: center;
	width: max-content;
	padding: 0.6rem 1rem 0.6rem 0.8rem;
	grid-template-columns: 1.2rem auto;
	justify-content: left;
	column-gap: 0.4rem;
	background: ${colors.JOY_MUSTARD_LIGHT};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	&.nudge {
		animation: nudge alternate 50ms 3.5;
	}
	svg {
		height: 1.2rem;
		width: 1.2rem;
	}
	@keyframes nudge {
		from {
			transform: translateX(-5%);
		}
		to {
			transform: translateX(5%);
		}
	}
`;

const InfoBanner = styled.div`
	display: grid;
	grid-template-columns: 2rem auto 1.6rem;
	margin-bottom: -0.8rem;
	grid-column-gap: 0.4rem;
	align-items: center;
	background-color: ${colors.FADED_PALE};
	color: ${colors.GREY_DS.G2};
	padding: 1.2rem;
	padding-right: 1.4rem;
	border-radius: 0.4rem;
	svg {
		height: 2rem;
		width: 2rem;
		path {
			stroke: ${colors.JOY_MUSTARD_3};
		}
	}
	svg.close-icon {
		cursor: pointer;
		height: 1.6rem;
		width: 1.6rem;
		path {
			stroke: ${colors.GREY_DS.G2};
		}
	}
	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
		b {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		}
	}
`;
const SelectScreen = ({
	id,
	product,
	pricing,
	booking,
	setTime,
	isDiscountedFutureProduct,
	router,
	setBookingVariant,
	setBookingTour,
	languageCode,
	setSlot,
	clearTimeSelection,
}) => {
	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
	} = booking;
	const [isExitIntentPopupOpen, toggleExitIntentPopup] = React.useState(
		false,
	);
	const [showDateChangeBanner, toggleDateChangeBanner] = React.useState(
		false,
	);
	const [
		highlightTimeSelection,
		toggleHighlightTimeSelection,
	] = React.useState(false);
	const [dateUpdated, setDateUpdated] = React.useState(false);
	const [autoScrollTimeEl, toggleAutoScrollTimeEl] = React.useState(false);
	const pillRef = React.createRef(null);

	React.useEffect(() => {
		toggleHighlightTimeSelection(false);
	}, [selectedTime]);

	React.useEffect(() => {
		const { listingPrice } = product;
		const { selectedTourId } = booking;

		// reset scroll to 0 on popState from Checkout Page.
		setTimeout(() => {
			reactScroll.scrollToTop();
		}, 0);
		if (!listingPrice) return;

		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing);
		const { inventoryStructure, tours } = pricing;
		const toursCount = tours?.size;

		if (
			!selectedTourId &&
			isSingleTourProduct(inventoryStructure) &&
			booking
		) {
			setDefaultTour();
		}

		selectPageEvents(
			flowType,
			finalPrice,
			currencyCode,
			router.query?.currencyCode,
			toursCount,
			VARIANTS.REVAMPED_SELECT_SCREEN,
		);
	}, []);

	React.useEffect(() => {
		// Reset time selection on date change.
		const { inventoryStructure } = pricing;
		if (
			!(
				isSingleDateProduct(inventoryStructure) ||
				isSingleTourProduct(inventoryStructure)
			)
		)
			clearTimeSelection({ id, time: null });
	}, [clearTimeSelection, id, selectedDate, pricing]);

	React.useEffect(() => {
		setDateUpdated(true);
		if (typeof window !== 'undefined' && pillRef?.current) {
			const pillEl = pillRef.current;
			if (pillEl) {
				const dataset = pillEl.dataset;
				if (dataset.animationTimeout)
					clearTimeout(dataset.animationTimeout);
				pillEl.classList.add('nudge');
				const timeout = setTimeout(() => {
					pillEl.classList.remove('nudge');
				}, 1500);
				dataset.animationTimeout = timeout;
			}
		}

		if (pricing) {
			const { inventoryStructure } = pricing;
			if (
				!selectedTime &&
				(isSingleDateProduct(inventoryStructure) ||
					isSingleTourProduct(inventoryStructure))
			) {
				const defaultInventory = getAvailableInventory(
					{ date: selectedDate },
					pricing,
				);
				if (defaultInventory) {
					setDefaultTime(defaultInventory);
				}
			}
		}
	}, [selectedDate, pricing]);

	React.useEffect(() => {
		toggleAutoScrollTimeEl(false);
	}, [selectedDate]);

	if (!pricing || !product) return <PageLoader />;

	const onTourItemClick = () => {
		toggleAutoScrollTimeEl(true);
	};

	const exitIntentPopupData = getExitIntentPopupData();
	const { inventoryStructure, tourMap, tours } = pricing;
	const isSingleTime = isSingleTimeProduct(inventoryStructure);
	const isSingleDate = isSingleDateProduct(inventoryStructure);
	const hasSingleTour = isSingleTourProduct(inventoryStructure);
	const firstTour = tours?.first();
	const { isFlexiHomo } = isFlexiTourInfo(tourMap);
	const { validity } = product;
	let isMultiTourSingleAvailability = false;
	if (selectedDate && selectedTime) {
		const variantList = getVariantList(pricing, selectedDate, selectedTime);
		isMultiTourSingleAvailability =
			!hasSingleTour &&
			variantList &&
			variantList.length === 1 &&
			variantList[0].isAvailable;
	}

	const setDefaultTour = () => {
		const { inventoryList, tourMap } = pricing;
		// For page to function, need to set tourId if single tour products
		if (inventoryList.size > 0) {
			const { tourId } = inventoryList.first();
			const tour = tourMap.getIn([String(tourId), 0]);
			const variantId = Number(tour?.get('variantId'));
			setBookingVariant({ id, variantId });
			setBookingTour({ id, tourId: Number(tourId) });
		}
	};

	const setDefaultTime = ({ startTime }) => {
		setTime({ id, time: startTime });
	};

	const onCheckoutClick = (tourId, variantId, selectedTime, selectedDate) => {
		const stage = BOOKING_FLOW_STAGE.CHECKOUT;
		if (!selectedTime) {
			toggleHighlightTimeSelection(true);
			return;
		}

		if (selectedTime === FLEXIBLE_START_TIME) {
			// Is Single Time Single Tour and Flexi product
			// select the first available time.

			const { startTime } = getFirstSlotForSelectedTour({
				pricing,
				selectedDate,
				tourId,
			});

			setSlot({
				id,
				time: startTime,
				pricing,
				tourId: parseInt(tourId),
			});
			setBookingTour({ id, tourId: parseInt(tourId) }, false);
		} else {
			setSlot({
				id,
				time: selectedTime,
				pricing,
				tourId: parseInt(tourId),
			});
			setBookingTour({ id, tourId: parseInt(tourId) }, false);
		}
		setBookingVariant({ id, variantId: parseInt(variantId) });

		bookingFlowPush({
			id,
			lang: languageCode,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId,
			variantId,
		});
	};

	const onNextAvailableClick = () => {
		toggleDateChangeBanner(true);
	};

	const closeDateChangeBanner = () => {
		toggleDateChangeBanner(false);
	};

	return (
		<div className='desktop-select-screen-page-container'>
			<BookingFlowHeader />
			<SelectScreenWrapper>
				<Section>
					<TextBlock
						as='div'
						color={colors.GREY_DS.G2}
						className='block'
						typeSetLabel={TYPE_LABELS.HEADING_SMALL}
					>
						{isSingleTime && isSingleDate
							? strings.VP_TITLE_DATE
							: strings.VP_TITLE_SELECT_DATE}
					</TextBlock>
					<Conditional if={validity}>
						<ValidityStrip validity={validity} isSelectScreen />
					</Conditional>
					<DateListWrapper pricing={pricing} id={id} />
				</Section>

				<Conditional
					if={!hasSingleTour && !isMultiTourSingleAvailability}
				>
					<Section>
						<Conditional if={showDateChangeBanner}>
							<InfoBanner>
								<InfoIcon />
								<LSpan className='block'>
									{strings.VP_DATE_CHANGED}{' '}
									<b>
										{moment(selectedDate).format('MMMM Do')}
									</b>
								</LSpan>
								<CloseMin
									className={'close-icon'}
									onClick={closeDateChangeBanner}
								/>
							</InfoBanner>
						</Conditional>
						<TitlePillWrapper>
							<TextBlock
								as='div'
								color={colors.GREY_DS.G2}
								className='block'
								typeSetLabel={TYPE_LABELS.HEADING_SMALL}
							>
								{strings.VP_TITLE_SELECT_PREFERENCE}
							</TextBlock>
							<Conditional if={dateUpdated}>
								<Pill ref={pillRef} className='pointing-finger'>
									<PointFinger />
									<TextBlock
										as='div'
										color={colors.GREY_DS.G2}
										className='block'
										typeSetLabel={
											TYPE_LABELS.UI_LABEL_REGULAR_HEAVY
										}
									>
										{strings.HERE}
									</TextBlock>
								</Pill>
							</Conditional>
						</TitlePillWrapper>
						<TourWrapper
							id={id}
							onNextAvailableClick={onNextAvailableClick}
							onTourItemClick={onTourItemClick}
							isDiscountedFutureProduct={
								isDiscountedFutureProduct
							}
						/>
					</Section>
				</Conditional>

				<Conditional
					if={
						(isSingleDate || hasSingleTour || selectedVariantId) &&
						!(isSingleTime && isSingleDate)
					}
				>
					<Section
						className={
							isFlexiHomo &&
							!hasSingleTour &&
							!isMultiTourSingleAvailability
								? 'hidden-element'
								: ''
						}
					>
						<TimeListWrapper
							id={id}
							tourId={selectedTourId}
							isMultiTourSingleAvailability={
								isMultiTourSingleAvailability
							}
							shouldAutoScroll={autoScrollTimeEl}
							highlight={highlightTimeSelection}
						/>
					</Section>
				</Conditional>
				<TourSelectionBar
					id={id}
					selectedTourId={
						isSingleDate || hasSingleTour
							? firstTour?.get('id')
							: selectedTourId
					}
					selectedDate={selectedDate}
					isSingleTour={hasSingleTour}
					selectedTime={selectedTime}
					isSingleTime={isSingleTime}
					onClick={() =>
						onCheckoutClick(
							isSingleDate || hasSingleTour
								? firstTour.get('id')
								: selectedTourId,
							isSingleDate || hasSingleTour
								? firstTour.get('variantId')
								: selectedVariantId,
							selectedTime,
							selectedDate,
						)
					}
				/>
			</SelectScreenWrapper>

			{/* Whitespace for footer */}
			<PaddingDiv />
			<ImageModal
				onClose={() => {
					toggleExitIntentPopup(false);
				}}
				onBodyClick={() => {
					copyTextToClipboard(
						exitIntentPopupData.couponCode,
						'Coupon code copied!',
					);
					toggleExitIntentPopup(false);
				}}
				isOpen={isExitIntentPopupOpen}
				imageUrl={exitIntentPopupData.imageUrl}
			/>
		</div>
	);
};

SelectScreen.propTypes = {
	id: PropTypes.string,
	product: PropTypes.object,
	pricing: PropTypes.object,
	booking: PropTypes.object,
	setTime: PropTypes.func.isRequired,
	isDiscountedFutureProduct: PropTypes.bool,
};

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const pricing = getPricing(state, id);
	const product = getProduct(state, id);
	const booking = getBooking(state, id);
	const tourId = getSelectedTourId(state, id);

	return {
		id,
		pricing,
		product,
		booking,
		isDiscountedFutureProduct: isDiscountedFutureProductType(state),
		tourId,
		languageCode: getCurrentLanguageCode(state),
	};
};

const mapDispatchToProps = {
	setSlot: setBookingSlot,
	setBookingTour: setBookingTourId,
	setTime: setBookingTime,
	setBookingVariant: setBookingVariantId,
	clearTimeSelection: setBookingTime,
};

const SelectPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectScreen),
);

export default SelectPage;
