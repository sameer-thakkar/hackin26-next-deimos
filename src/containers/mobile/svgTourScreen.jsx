import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import LfcCardSection from 'Components/common/lfcCardSection';
import LfcCarouselGallery from 'Components/common/lfcCarouselGallery';
import PageLoader from 'Components/common/pageLoader';
import RenderOneOf from 'Components/common/renderOneOf';
import TimeSlotSelection from 'Components/mobile/timeSlotSelection';
import TourTimeSelection from 'Components/mobile/tourTimeSelection';

import { requestFullScreen } from 'Utils/addressBarCollapseUtils';
import { trackPageView } from 'Utils/analytics';
import {
	bookingFlowPush,
	bookingFlowReplace,
	checkIfArabianGrandPrixProduct,
	checkIfBahrainGrandPrixProduct,
	checkIfSaudiGrandPrixProduct,
} from 'Utils/bookingFlowUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getDateWeekRange } from 'Utils/pricingUtils';
import { getBookPageInstructions } from 'Utils/productUtils';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	GRAND_PRIX,
	PAGE_TYPE,
} from 'Constants/constants';

const ScreenWrapper = styled.div`
	${({ hasBookPageInstructions }) =>
		hasBookPageInstructions &&
		css`
			overflow-x: unset;

			.tour-time-selection-wrapper {
				position: relative;

				.seat-time-selector-wrapper {
					position: sticky;
					top: 5.6rem;
					height: fit-content;
				}

				.times-wrapper {
					padding-top: 0;
					margin-top: 3rem;
				}
			}

			.instructions-banner {
				margin: 1.6rem 0 3.2rem;
			}
		`}

	${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct &&
		css`
			.selection {
				padding: 0 !important;
			}

			.after-date-wrapper {
				min-height: auto !important;
				margin-bottom: 2.4rem;
				position: relative;
				z-index: 1;
			}

			.seat-time-selector-wrapper {
				height: fit-content;
			}
		`};
`;

const ImageBannerWrapper = styled.div`
	width: 100%;

	img {
		width: 100%;
		height: 100%;
	}
`;

const GalleryWrapper = styled.div`
	margin-bottom: 4rem;
	padding: 0 1.6rem;
	width: 100%;
`;

const SectionWrapper = styled.div`
	margin-bottom: 8rem;
	padding: 0 1.6rem;
	width: 100%;
`;

class SvgTourScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		currentCity: PropTypes.object.isRequired,
		seatSVG: PropTypes.string,
		onStageChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		bookingFlowStage: PropTypes.string,
		children: PropTypes.node,
		location: PropTypes.object,
		onFetchPricing: PropTypes.func.isRequired,
		params: PropTypes.object.isRequired,
	};

	componentDidMount() {
		const { id, onFetchPricingForDateRange, booking, pricing } = this.props;
		const {
			selectedDate,
			selectedVariantId: variantId,
			selectedTime,
			language: lang,
		} = booking;
		const { inventoryMapByDate } = pricing ?? {};
		let isInventoryDataAvailable = inventoryMapByDate?.[selectedDate];

		if (!isInventoryDataAvailable) {
			const { fromDate, toDate } = getDateWeekRange({ selectedDate });
			onFetchPricingForDateRange({
				productId: id,
				fromDate,
				toDate,
				selectedDate,
				variantId,
				lang,
			});
		}
		trackPageView({
			pageType: PAGE_TYPE.TOURS,
		});
		if (!selectedTime) this.tryAutoSelect();
		requestFullScreen();
		// scroll to the top to make sure book instructions banner is visible
		window.scroll(0, 0);
	}

	onDateChange = date => {
		const {
			product: { id },
			onDateChange,
		} = this.props;
		onDateChange({ id, date });
		this.onTimeChange(null);
	};

	onTimeChange = (time, defaultSelection) => {
		const {
			product: { id },
			onTimeChange,
		} = this.props;
		onTimeChange({ id, time, defaultSelection });
	};

	onSlotChange = ({ time, tourId, variantId }, auto = false) => {
		const {
			product: { id },
			onSlotChange,
			onVariantChange,
			pricing,
		} = this.props;
		onSlotChange({ id, pricing, time, tourId });
		onVariantChange({ id, variantId, defaultSelection: false });
		this.onStageChange(tourId, variantId, auto);
	};

	onSeatMapChange = ({ seatMapInfo }) => {
		const {
			product: { id },
			onSeatMapChange,
		} = this.props;
		onSeatMapChange({ id, seatMapInfo });
	};

	onStageChange = (tourId, variantId, auto = false) => {
		const {
			product: { id },
			params: { lang },
			booking: { selectedDate, selectedTime },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
		const subStage = BOOKING_FLOW_SUBSTAGE.PAX;
		const flowParams = {
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId,
			variantId,
		};
		if (auto) {
			bookingFlowReplace(flowParams);
		} else {
			bookingFlowPush(flowParams);
		}
	};

	tryAutoSelect = () => {
		const { pricing, booking } = this.props;
		const { selectedDate } = booking;
		if (!selectedDate) return;

		const { inventoryMapByDateTime } = pricing;
		const availableTimeSlots =
			Object.keys(inventoryMapByDateTime?.[selectedDate] ?? {}) ?? [];

		// auto select time if tour is single time.
		if (availableTimeSlots.length === 1)
			this.onTimeChange(availableTimeSlots[0], true);
	};

	hasSingleTour = () => this.props.pricing?.tours.length === 1;

	render() {
		const {
			id,
			lang,
			seatSVG,
			pricing,
			booking,
			availableSeatsMap,
			children,
			isPriceFetchInProgress,
			product,
		} = this.props;
		if (isPriceFetchInProgress) {
			return <PageLoader />;
		}
		const { selectedDate, selectedTime } = booking;
		const { seatingChartUpload } = pricing;
		const bookPageInstructions = getBookPageInstructions(product);
		const hasBookPageInstructions = !!bookPageInstructions;
		const isArabianGrandPrixProduct = checkIfArabianGrandPrixProduct(id);

		return (
			<ScreenWrapper
				hasBookPageInstructions={hasBookPageInstructions}
				className='product-page-wrapper product-booking-wrapper'
				$isArabianGrandPrixProduct={isArabianGrandPrixProduct}
			>
				<ImageBannerWrapper>
					<RenderOneOf
						positionalConditions={[
							checkIfBahrainGrandPrixProduct(id),
							checkIfSaudiGrandPrixProduct(id),
						]}
						noDefault
					>
						<img
							alt='Bahrain GP Banner'
							src={getImgixUrl({
								url: GRAND_PRIX.BAHRAIN_GP.BANNER_IMAGE_URL
									.MOBILE,
								width: 900,
							})}
						/>
						<img
							alt='Saudi GP Banner'
							src={getImgixUrl({
								url: GRAND_PRIX.SAUDI_GP.BANNER_IMAGE_URL
									.MOBILE,
								width: 900,
							})}
						/>
					</RenderOneOf>
				</ImageBannerWrapper>
				{hasBookPageInstructions && (
					<BookPageBanner id={id} markdown={bookPageInstructions} />
				)}
				<div className='after-date-wrapper'>
					{this.hasSingleTour() ? (
						<TimeSlotSelection onStageChange={this.onStageChange} />
					) : (
						<TourTimeSelection
							id={id}
							booking={booking}
							seatSVG={seatingChartUpload ? seatSVG : null}
							pricing={pricing}
							date={selectedDate}
							filteredTime={selectedTime}
							onTimeChange={this.onTimeChange}
							onStageChange={this.onStageChange}
							onSlotChange={this.onSlotChange}
							availableSeatsMap={availableSeatsMap}
							onDateChange={this.onDateChange}
						/>
					)}
				</div>
				{children}
				<Conditional if={isArabianGrandPrixProduct}>
					<GalleryWrapper>
						<LfcCarouselGallery id={String(id)} lang={lang} />
					</GalleryWrapper>
					<SectionWrapper>
						<LfcCardSection id={String(id)} lang={lang} />
					</SectionWrapper>
				</Conditional>
			</ScreenWrapper>
		);
	}
}

const SvgTourPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SvgTourScreen),
);

export default SvgTourPage;
