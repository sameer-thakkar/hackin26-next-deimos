import React from 'react';

import { DownArrowSvg } from 'Assets/svg/product';

import { getScheduleInfoList } from 'Utils/bookingUtils';
import { log } from 'Utils/logUtils';
import { smoothScroll } from 'Utils/scrollUtils';

import TimesHeader from './timesHeader';
import TourSlotsList from './tourSlotsList';

type Props = {
	pricing?: any;
	date?: string;
	filteredTime?: string;
	highlightedTourId?: number;
	clickedTourId?: number;
	onTourHover: (...args: any[]) => any;
	onTimeChange: (...args: any[]) => any;
	onSlotChange: (...args: any[]) => any;
	availableSeatsMap?: any;
	onRemoveClickedTour?: (...args: any[]) => any;
};

class SlotSelection extends React.PureComponent<Props> {
	componentDidMount() {
		this.setupScrollObservers();
		this.updateScrollIndicatorState();
	}

	componentDidUpdate() {
		this.updateScrollIndicatorState();
	}

	componentWillUnmount() {
		this.removeScrollObservers();
	}

	onScrollChanged = () => {
		this.updateScrollIndicatorState();
	};

	onScrollIndicatorClicked = () => {
		const seatMap = this.props.pricing?.seatingChartUpload;
		const context = seatMap
			? document.getElementsByClassName('tour-slots-list-wrapper')[0]
			: null;
		const headerNode = document.getElementsByClassName('header')[0];
		const { bottomHiddenTour } = this.getHiddenTours();

		if (bottomHiddenTour) {
			const initial = context ? context.scrollTop : pageYOffset;
			const offset = context
				? (bottomHiddenTour as any).offsetHeight
				: (headerNode as any).offsetHeight;
			const end =
				initial + bottomHiddenTour.getBoundingClientRect().top - offset;
			smoothScroll(end, 500, null, context);
			log('smoothScroll', end);
		} else {
			smoothScroll(0, 500, null, context);
			log('smoothScroll', '0');
		}
	};

	/**
	 * @returns {string} the common schedule info if all the tours have the
	 * same schedule info. Empty string o.w
	 */
	getCommonScheduleInfo = () => {
		const { pricing, date } = this.props;
		const scheduleInfoList = getScheduleInfoList(pricing, date);
		const uniqueScheduleInfos = scheduleInfoList.reduce(
			(list: any, cur: any) => {
				if (list.indexOf(cur) === -1) list.push(cur);
				return list;
			},
			[],
		);
		return uniqueScheduleInfos.length === 1 ? scheduleInfoList?.[0] : '';
	};

	getTourSlotsListProps = (showScheduleInfo: any) => {
		const {
			pricing,
			date,
			filteredTime,
			highlightedTourId,
			clickedTourId,
			onSlotChange,
			availableSeatsMap,
		} = this.props;
		return {
			pricing,
			date,
			highlightedTourId,
			clickedTourId,
			onSlotChange,
			availableSeatsMap,
			onTourHover: this.props.onTourHover,
			filteredTime,
			showScheduleInfo,
		};
	};

	setupScrollObservers = () => {
		const { seatingChartUpload, seatmapEmbeddedUrl } = this.props.pricing;
		if (seatmapEmbeddedUrl) {
			return;
		}
		const context = seatingChartUpload
			? document.getElementsByClassName('tour-slots-list-wrapper')[0]
			: window;

		context.addEventListener('scroll', this.onScrollChanged);

		const scrollingWrapper = document.getElementsByClassName(
			'tour-slots-scrolling-wrapper',
		)[0];
		scrollingWrapper.addEventListener(
			'transitionend',
			this.onScrollChanged,
		);
	};

	getHiddenTours = () => {
		const seatMap = this.props.pricing?.seatingChartUpload;
		const context = seatMap
			? document.getElementsByClassName('tour-slots-list-wrapper')[0]
			: window;
		const scrollTop = seatMap
			? (context as any).getBoundingClientRect().top
			: 0;
		const scrollBottom = seatMap
			? (context as any).offsetHeight +
			  (context as any).getBoundingClientRect().top
			: window.innerHeight;
		const tourSlotsWrappers = document.querySelectorAll(
			'.tour-slots-outer-wrapper',
		);

		let bottomHiddenTour = null;
		let topHiddenTour = null;
		for (let i = 0; i < tourSlotsWrappers.length; i++) {
			const wrapper = tourSlotsWrappers[i];
			const top = wrapper.getBoundingClientRect().top;
			const bottom = wrapper.getBoundingClientRect().bottom;

			if (bottom < scrollTop) {
				topHiddenTour = wrapper;
			}

			if (top > scrollBottom && !wrapper.classList.contains('hidden')) {
				bottomHiddenTour = wrapper;
				break;
			}
		}

		return { topHiddenTour, bottomHiddenTour };
	};

	removeScrollObservers = () => {
		const { seatingChartUpload, seatmapEmbeddedUrl } = this.props.pricing;
		if (seatmapEmbeddedUrl) {
			return;
		}
		const context = seatingChartUpload
			? document.getElementsByClassName('tour-slots-list-wrapper')[0]
			: window;

		if (context)
			context.removeEventListener('scroll', this.onScrollChanged);

		const scrollingWrapper = document.getElementsByClassName(
			'tour-slots-scrolling-wrapper',
		)[0];
		if (scrollingWrapper)
			scrollingWrapper.removeEventListener(
				'transitionend',
				this.onScrollChanged,
			);
	};

	updateScrollIndicatorState = () => {
		const { topHiddenTour, bottomHiddenTour } = this.getHiddenTours();

		if ((this as any).scrollIndicator) {
			if (!topHiddenTour && !bottomHiddenTour) {
				(this as any).scrollIndicator.classList.add('hidden');
			} else {
				(this as any).scrollIndicator.classList.remove('hidden');

				if (topHiddenTour && !bottomHiddenTour) {
					(this as any).scrollIndicator.classList.add('to-top');
				} else {
					(this as any).scrollIndicator.classList.remove('to-top');
				}
			}
		}
	};

	render() {
		const { pricing, onRemoveClickedTour, clickedTourId } = this.props;

		// if the schedule is common for all tours it will be shown outside
		// at a common place other wise inside each tour
		const commonScheduleInfo = this.getCommonScheduleInfo();
		const showIndividualScheduleInfo = !commonScheduleInfo;
		const tourSlotsListProps = this.getTourSlotsListProps(
			showIndividualScheduleInfo,
		);

		return (
			<div className='times-wrapper'>
				<TimesHeader
					pricing={pricing}
					clickedTourId={clickedTourId}
					onRemoveClickedTour={onRemoveClickedTour}
				/>
				{commonScheduleInfo ? (
					<div className='schedule-info'>
						<span>{commonScheduleInfo}</span>
					</div>
				) : null}
				<TourSlotsList {...tourSlotsListProps} />
				<div
					className='scroll-indicator hidden'
					onClick={this.onScrollIndicatorClicked}
					ref={node => {
						(this as any).scrollIndicator = node;
					}}
				>
					<div className='scroll-indicator-inner'>
						<DownArrowSvg />
					</div>
				</div>
			</div>
		);
	}
}

export default SlotSelection;
