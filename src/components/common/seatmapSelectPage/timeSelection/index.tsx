import React, { Component } from 'react';
import { useRouter } from 'next/router';

import { Button } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import { hpPartTwoTime } from 'Components/common/customHarryPotter';
import type { FilterTimeProps } from 'Components/common/seatmapSelectPage/timeSelection/inteface';
import {
	InlineLoader,
	LoaderWrapper,
	NextButtonWrapper,
	SingleTimeSlot,
	TimeSlot,
	TimeSlotContainer,
	TwoPartTimeSlot,
} from 'Components/common/seatmapSelectPage/timeSelection/styles';

import { Sandclock } from 'Assets/svg/desktop/sandclock';
import { RightArrowIconSvg } from 'Assets/svg/product';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { routeToBookingFlow } from 'Utils/bookingFlowUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { format, getHumanReadableTime } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';
import {
	getBooking,
	getCalendarInventories,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getTimeFromUrl,
} from 'Utils/urlUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingTime } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	HARRY_POTTER_CURSED_CHILD_TGID,
} from 'Constants/constants';

import { BroadwayTimeDropdown } from './broadwayTimeDropdown';

type FilterTimeComponentProps = FilterTimeProps & {
	intl: TIntlAdapter;
};

class FilterTimeComponent extends Component<FilterTimeComponentProps> {
	state = {
		isHovered: false,
		showLoader: false,
		isFetchingPricing: false,
		isLoading: false,
	};

	componentDidMount() {
		const { pricing, autoSelect = true } = this.props;
		if (pricing && autoSelect) this.getAutoTimeSelectionOnMount();
	}

	componentDidUpdate(prevProps: Readonly<FilterTimeProps>): void {
		const { date, pricing } = this.props;
		if (prevProps.date !== date) this.onFetchPricing();
		if (prevProps.pricing === undefined && pricing)
			this.getAutoTimeSelectionOnMount();
	}

	UNSAFE_componentWillReceiveProps(nextProps: any) {
		const { filteredTime, autoSelect } = nextProps;
		if (!filteredTime) {
			if (autoSelect) {
				this.autoSelectFirstTime(nextProps);
			}
		}
	}

	onFetchPricing = () => {
		const {
			pricing,
			date,
			fetchPricing,
			product,
			lang,
			autoSelect = true,
		} = this.props;
		if (!pricing || !product) return;
		const { id } = product;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });

		if (allTimes?.length === 0 && fetchPricing) {
			this.setState({ showLoader: true });
			fetchPricing({
				id,
				selectedDate: date,
				lang,
			})
				.then(() => {
					if (autoSelect) this.tryAutoSelect(this.props);
				})
				.finally(() => {
					this.setState({ showLoader: false });
				});
		} else if (autoSelect) {
			this.tryAutoSelect(this.props);
		}
	};

	getAutoTimeSelectionOnMount = () => {
		const {
			pricing,
			location,
			filteredTime,
			autoSelect,
			date,
			onTimeChange,
			product,
			handleTimeChange,
		} = this.props;
		if (!product || !pricing) return;
		const { id } = product;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		const timeFromUrl = getTimeFromUrl(location);

		if (!filteredTime) {
			if (timeFromUrl && allTimes && allTimes.includes(timeFromUrl)) {
				onTimeChange?.({
					id,
					time: timeFromUrl,
					defaultSelection: true,
				});
				handleTimeChange?.();
			} else if (autoSelect) {
				this.autoSelectFirstTime(this.props);
			}
			this.onFetchPricing();
		}
	};

	handleMouseEnter = () => {
		this.setState({
			isHovered: true,
		});
	};

	handleMouseLeave = () => {
		this.setState({
			isHovered: false,
		});
	};

	onFilterTimeClick = ({ time, defaultSelection }: any) => {
		const { onTimeChange, product, handleTimeChange } = this.props;
		if (!product) return;

		handleTimeChange?.();
		onTimeChange?.({ id: product.id, time, defaultSelection });
	};

	routeToBookingFlow = (selectedTime: any, reload = false) => {
		const {
			product,
			location: {
				query: { lang },
			},
			booking,
			date,
		} = this.props;
		const fullDateAsString = format(date, 'yyyy-mm-dd', true);
		if (!date || !selectedTime) return;
		routeToBookingFlow(
			product?.id,
			{
				...booking,
				selectedDate: fullDateAsString,
				selectedTime,
			},
			{
				lang,
				date,
			},
			reload,
			product,
		);
	};

	onConfirm = (time?: string) => {
		const isSeatmapPage =
			doesCurrentRouteIncludeString(BOOKING_FLOW_STAGE.SEATMAP_SELECT, {
				asPath: window?.location?.href,
			}) ||
			doesCurrentRouteIncludeString(BOOKING_FLOW_STAGE.SEATMAP_VARIANT, {
				asPath: window?.location?.href,
			});

		const isExternalSeatmap = doesCurrentRouteIncludeString(
			BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT,
			{
				asPath: window?.location?.href,
			},
		);

		trackEvent({
			eventName: 'Entertainment Page CTA Clicked',
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Continue',
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: isExternalSeatmap
				? 'Seats Page'
				: isSeatmapPage
				? 'Seatmap page'
				: 'Show page',
		});
		const { filteredTime, handleTimeChange } = this.props;
		handleTimeChange?.();
		if (this.props.onConfirm) {
			this.setState({ isLoading: false });
			this.props.onConfirm({ isFromTimeSlot: true });
			if (time && time !== filteredTime) this.onFilterTimeClick({ time });
		}
		if (this.props.routeToBookingFlow && !this.props.isBroadwayTimeSlot)
			this.routeToBookingFlow(
				time || this.props.filteredTime,
				!(isSeatmapPage || isExternalSeatmap),
			);
	};

	getSpinningLoader = () => (
		<LoaderWrapper>
			<InlineLoader />
		</LoaderWrapper>
	);

	getNextButton = (time: string) => {
		const { intl } = this.props;
		return (
			<NextButtonWrapper
				isMwebBroadwayTimeSlot={
					!PlatformUtils.isDesktop() &&
					this.props?.isExperimantalTimeSlot
				}
			>
				<Button
					as={'button'}
					state={this.state.isLoading ? 'loading' : 'default'}
					primaryText={capitalizeFirstLetter(
						intl.t('NEXT').toLowerCase(),
					)}
					onClick={() => {
						this.setState({ isLoading: true });
						this.onConfirm(time);
					}}
					data-qa-marker={'seatmap-select-next-button'}
					data-qa-id={'seatmap-select-next-button'}
				/>
			</NextButtonWrapper>
		);
	};

	getFilterTimes = (timeSlots: any) => {
		// Harry Potter hardcoded data begins
		const {
			intl,
			product,
			showContinueButton,
			isInCalendar,
			isInDateTimeDrawer,
			highlightSelectedTimeSlot = true,
			date,
			booking,
			lang,
			isBroadwayTimeSlot,
		} = this.props;
		if (!product) return null;
		const { id, currency } = product;
		const { selectedDate } = booking ?? {};
		const isHarryPotterTgid = String(id) === HARRY_POTTER_CURSED_CHILD_TGID;

		if (isHarryPotterTgid) {
			return timeSlots.map((timeSlot: any, index: any) => {
				let partTwoTime = hpPartTwoTime(timeSlot?.startTime);
				const time1 =
					timeSlot && timeSlot?.startTime
						? new Date(`1970-01-01T${timeSlot?.startTime}Z`)
						: null;
				const time2 = partTwoTime
					? new Date(`1970-01-01T${partTwoTime}Z`)
					: null;
				let interval = `${2}${intl.t(
					'BOOKING_PAGE_TIME.HOUR',
				)} ${20}${intl.t('BOOKING_PAGE_TIME.MINUTE')}`;
				if (time2 && time1) {
					const diffInMilliseconds =
						Number(time2) -
						Number(time1) -
						(2 * 60 + 40) * 60 * 1000;
					const hours = Math.floor(
						diffInMilliseconds / (1000 * 60 * 60),
					);
					const minutes = Math.floor(
						(diffInMilliseconds % (1000 * 60 * 60)) / (1000 * 60),
					);
					interval = `${hours}${intl.t(
						'BOOKING_PAGE_TIME.HOUR',
					)} ${minutes}${intl.t('BOOKING_PAGE_TIME.MINUTE')}`;
				}
				return (
					<>
						<TwoPartTimeSlot
							key={index}
							isInCalendar={isInCalendar}
							isInDateTimeDrawer={isInDateTimeDrawer}
						>
							<div className='time'>
								<div className='time-index'>1</div>
								<div className='show-details'>
									{getHumanReadableTime(
										timeSlot?.startTime,
										lang,
										'LT',
									)}
									<div className='duration'>
										<Sandclock />
										<p>
											{intl.t('DURATION')}:{' '}
											{`2${intl.t(
												'BOOKING_PAGE_TIME.HOUR',
											)} 40${intl.t(
												'BOOKING_PAGE_TIME.MINUTE',
											)}`}
										</p>
									</div>
								</div>
							</div>
							<div className='gap'>
								<div className='spacer' />
								{intl.t('LTT.INTERVAL')}: {interval}
							</div>
							<div className='time'>
								<div className='time-index'>2</div>
								<div className='show-details'>
									{getHumanReadableTime(
										partTwoTime,
										lang,
										'LT',
									)}
									<div className='duration'>
										<Sandclock />
										<p>
											{intl.t('DURATION')}:{' '}
											{`2${intl.t(
												'BOOKING_PAGE_TIME.HOUR',
											)} 35${intl.t(
												'BOOKING_PAGE_TIME.MINUTE',
											)}`}
										</p>
									</div>
								</div>
							</div>
						</TwoPartTimeSlot>
						{showContinueButton &&
							this.getNextButton(timeSlot?.startTime)}
					</>
				);
			});
		}

		if (timeSlots?.length <= 1)
			return (
				<>
					<SingleTimeSlot
						isDesktop={PlatformUtils.isDesktop()}
						isInCalendar={isInCalendar}
						isInDateTimeDrawer={isInDateTimeDrawer}
						isBroadwayTimeSlot={isBroadwayTimeSlot}
						data-qa-marker='single-time-slot'
					>
						<div className='sub-heading'>
							{intl.t('LTT.EXPERIENCE_AVAILABLE_ONLY_AT')}
						</div>
						<div className='time'>
							{getHumanReadableTime(
								timeSlots?.[0]?.startTime,
								lang,
								'LT',
							)}
						</div>
					</SingleTimeSlot>
					{showContinueButton &&
						(!isBroadwayTimeSlot || isInDateTimeDrawer) &&
						this.getNextButton(timeSlots?.[0]?.startTime)}
				</>
			);

		if (
			isBroadwayTimeSlot &&
			PlatformUtils.isDesktop() &&
			timeSlots.length > 3
		) {
			return (
				<BroadwayTimeDropdown
					timeSlots={timeSlots}
					onTimeChange={this.onFilterTimeClick}
					id={id}
					onConfirm={this.onConfirm}
				/>
			);
		}

		return timeSlots.map((timeSlot: any, index: any) => {
			const {
				retailPrice = 0,
				listingPrice = 0,
				discount = 0,
			} = timeSlot?.priceProfile?.persons?.[0] ?? {};
			const { paxAvailability } = timeSlot;
			const hasSellingOutFastBooster =
				paxAvailability?.[0]?.availability === 'LIMITED';
			const finalDiscount =
				((retailPrice + listingPrice) / listingPrice) * 100 + discount;
			return (
				<TimeSlot
					key={index}
					isSelected={
						highlightSelectedTimeSlot &&
						selectedDate === date &&
						this.props.filteredTime === timeSlot?.startTime
					}
					isInCalendar={isInCalendar}
					isInDateTimeDrawer={isInDateTimeDrawer}
					onClick={() => {
						this.onFilterTimeClick({ time: timeSlot?.startTime });
						this.onConfirm(timeSlot?.startTime);
					}}
					isBroadwayTimeSlot={isBroadwayTimeSlot}
					data-qa-marker={`calendar-time-slot-${index}`}
				>
					<div className='content-column'>
						<div className='time'>
							{getHumanReadableTime(
								timeSlot?.startTime,
								lang,
								'LT',
							)}
						</div>
						<Conditional if={hasSellingOutFastBooster}>
							<div className='selling-fast-booster'>
								<span className='fire-icon'>🔥</span>{' '}
								{intl.t('BOOSTERS.SELLING_OUT_FAST')}
							</div>
						</Conditional>
					</div>
					<Conditional if={!isBroadwayTimeSlot}>
						<div className='right-side'>
							<div className='content-column'>
								<div className='price-block-time-slot'>
									{retailPrice > listingPrice && (
										<span className='scratch-price-time-slot'>
											{formatPrice(retailPrice, currency)}
										</span>
									)}
									<span className='original-price'>
										{formatPrice(listingPrice, currency)}
									</span>
								</div>
								<Conditional if={finalDiscount === 0}>
									<div className='save-value-time-slot'>
										{intl.formatMessage(
											'OFF_PERCENT',
											finalDiscount,
										)}
									</div>
								</Conditional>
							</div>
							{showContinueButton && (
								<RightArrowIconSvg
									width={isInDateTimeDrawer ? 12 : 16}
									height={isInDateTimeDrawer ? 12 : 16}
								/>
							)}
						</div>
					</Conditional>
				</TimeSlot>
			);
		});
	};

	autoSelectFirstTime = (nextProps: any) => {
		const { pricing, date } = nextProps;
		if (!pricing) return;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		if (allTimes && allTimes.length >= 1) {
			this.onFilterTimeClick({
				time: allTimes?.[0],
				defaultSelection: true,
			});
		}
	};

	tryAutoSelect = (nextProps: any) => {
		const { pricing, date } = nextProps;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		if (allTimes && allTimes.length === 1) {
			this.onFilterTimeClick({
				time: allTimes?.[0],
				defaultSelection: true,
			});
		}
	};

	render() {
		const {
			pricing,
			date,
			showSpinningLoader = true,
			isInCalendar,
			lang,
			fetchPricing,
			product,
			location,
		} = this.props;
		const { showLoader, isFetchingPricing } = this.state;

		const id = product?.id ?? location?.query?.id;

		if (
			showSpinningLoader &&
			(showLoader || !date || !pricing || !product)
		) {
			if (date && !pricing && fetchPricing && !isFetchingPricing && id) {
				this.setState({ isFetchingPricing: true });
				fetchPricing({
					id,
					selectedDate: date,
					lang,
				}).then(() => {
					this.setState({ isFetchingPricing: false });
				});
			}
			return this.getSpinningLoader();
		}
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date }, true);

		if (showSpinningLoader && allTimes?.length === 0) {
			return this.getSpinningLoader();
		}

		return (
			<TimeSlotContainer
				isBroadwayTimeSlot={this.props.isBroadwayTimeSlot}
				isInCalendar={isInCalendar}
				isDesktop={PlatformUtils.isDesktop()}
			>
				{allTimes?.length > 0 && this.getFilterTimes(allTimes)}
			</TimeSlotContainer>
		);
	}
}

const FilterTime = (props: FilterTimeProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const { query, pathname, asPath } = useRouter();
	const id = props.id ?? query.id;

	const inventoryData = useAppSelector(state =>
		getCalendarInventories(state, id),
	);
	const product = useAppSelector(state => getProduct(state, id));
	const pricing = useAppSelector(state => getPricing(state, id));
	const booking = useAppSelector(state => getBooking(state, id));
	const location = getLocationObjectFromRouter(query, pathname, asPath);

	return (
		<FilterTimeComponent
			{...props}
			intl={intl}
			product={product}
			pricing={pricing}
			booking={booking}
			location={location}
			inventoryData={inventoryData}
			onTimeChange={payload => dispatch(setBookingTime(payload))}
		/>
	);
};

export default FilterTime;
