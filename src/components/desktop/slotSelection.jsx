import React from 'react';
import PropTypes from 'prop-types';
import TourSlotsList from './tourSlotsList';
import { getScheduleInfoList } from 'Utils/bookingUtils';
import TimesHeader from './timesHeader';
import { smoothScroll } from 'Utils/scrollUtils';
import { log } from 'Utils/logUtils';
import { DownArrowSvg } from 'Assets/svg/product';

class SlotSelection extends React.PureComponent {
	static propTypes = {
		pricing: PropTypes.object.isRequired,
		date: PropTypes.string.isRequired,
		filteredTime: PropTypes.string,
		highlightedTourId: PropTypes.number,
		clickedTourId: PropTypes.number,
		onTourHover: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onRemoveClickedTour: PropTypes.func.isRequired,
	};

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
		const seatMap = this.props.pricing.get('seatingChartUpload');
		const context = seatMap
			? document.getElementsByClassName('tour-slots-list-wrapper')[0]
			: null;
		const headerNode = document.getElementsByClassName('header')[0];
		const { bottomHiddenTour } = this.getHiddenTours();

		if (bottomHiddenTour) {
			const initial = context ? context.scrollTop : pageYOffset;
			const offset = context
				? bottomHiddenTour.offsetHeight
				: headerNode.offsetHeight;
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
		const uniqueScheduleInfos = scheduleInfoList.reduce((list, cur) => {
			if (list.indexOf(cur) === -1) list.push(cur);
			return list;
		}, []);
		return uniqueScheduleInfos.length === 1 ? scheduleInfoList.get(0) : '';
	};

	getTourSlotsListProps = showScheduleInfo => {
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
		const seatMap = this.props.pricing.get('seatingChartUpload');
		const context = seatMap
			? document.getElementsByClassName('tour-slots-list-wrapper')[0]
			: window;
		const scrollTop = seatMap ? context.getBoundingClientRect().top : 0;
		const scrollBottom = seatMap
			? context.offsetHeight + context.getBoundingClientRect().top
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

		if (this.scrollIndicator) {
			if (!topHiddenTour && !bottomHiddenTour) {
				this.scrollIndicator.classList.add('hidden');
			} else {
				this.scrollIndicator.classList.remove('hidden');

				if (topHiddenTour && !bottomHiddenTour) {
					this.scrollIndicator.classList.add('to-top');
				} else {
					this.scrollIndicator.classList.remove('to-top');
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
						this.scrollIndicator = node;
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
