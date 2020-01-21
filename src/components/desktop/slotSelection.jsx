import React from 'react';
import PropTypes from 'prop-types';
import VariantSlotsList from './variantSlotsList';
import BookingUtils from 'Utils/bookingUtils';
import TimesHeader from './timesHeader';
import smoothScroll from 'Utils/scrollUtils';
import LogUtils from 'Utils/logUtils';
import EmbedSvg from '../core/common/embedSVG';

class SlotSelection extends React.PureComponent {
	static propTypes = {
		pricing: PropTypes.object.isRequired,
		date: PropTypes.string.isRequired,
		filteredTime: PropTypes.string,
		highlightedTourId: PropTypes.number,
		clickedTourId: PropTypes.number,
		onVariantHover: PropTypes.func.isRequired,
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
			? document.getElementsByClassName('variant-slots-list-wrapper')[0]
			: null;
		const headerNode = document.getElementsByClassName('header')[0];
		const { bottomHiddenVariant } = this.getHiddenVariants();

		if (bottomHiddenVariant) {
			const initial = context ? context.scrollTop : pageYOffset;
			const offset = context
				? bottomHiddenVariant.offsetHeight
				: headerNode.offsetHeight;
			const end =
				initial +
				bottomHiddenVariant.getBoundingClientRect().top -
				offset;
			smoothScroll(end, 500, null, context);
			LogUtils.log('smoothScroll', end);
		} else {
			smoothScroll(0, 500, null, context);
			LogUtils.log('smoothScroll', '0');
		}
	};

	/**
	 * @returns {string} the common schedule info if all the variants have the
	 * same schedule info. Empty string o.w
	 */
	getCommonScheduleInfo = () => {
		const { pricing, date } = this.props;
		const scheduleInfoList = BookingUtils.getScheduleInfoList(
			pricing,
			date,
		);
		const uniqueScheduleInfos = scheduleInfoList.reduce((list, cur) => {
			if (list.indexOf(cur) === -1) list.push(cur);
			return list;
		}, []);
		return uniqueScheduleInfos.length === 1 ? scheduleInfoList.get(0) : '';
	};

	getVariantSlotsListProps = showScheduleInfo => {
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
			onVariantHover: this.props.onVariantHover,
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
			? document.getElementsByClassName('variant-slots-list-wrapper')[0]
			: window;

		context.addEventListener('scroll', this.onScrollChanged);

		const scrollingWrapper = document.getElementsByClassName(
			'variant-slots-scrolling-wrapper',
		)[0];
		scrollingWrapper.addEventListener(
			'transitionend',
			this.onScrollChanged,
		);
	};

	getHiddenVariants = () => {
		const seatMap = this.props.pricing.get('seatingChartUpload');
		const context = seatMap
			? document.getElementsByClassName('variant-slots-list-wrapper')[0]
			: window;
		const scrollTop = seatMap ? context.getBoundingClientRect().top : 0;
		const scrollBottom = seatMap
			? context.offsetHeight + context.getBoundingClientRect().top
			: window.innerHeight;
		const variantSlotsWrappers = document.querySelectorAll(
			'.variant-slots-outer-wrapper',
		);

		let bottomHiddenVariant = null;
		let topHiddenVariant = null;
		for (let i = 0; i < variantSlotsWrappers.length; i++) {
			const wrapper = variantSlotsWrappers[i];
			const top = wrapper.getBoundingClientRect().top;
			const bottom = wrapper.getBoundingClientRect().bottom;

			if (bottom < scrollTop) {
				topHiddenVariant = wrapper;
			}

			if (top > scrollBottom && !wrapper.classList.contains('hidden')) {
				bottomHiddenVariant = wrapper;
				break;
			}
		}

		return { topHiddenVariant, bottomHiddenVariant };
	};

	removeScrollObservers = () => {
		const { seatingChartUpload, seatmapEmbeddedUrl } = this.props.pricing;
		if (seatmapEmbeddedUrl) {
			return;
		}
		const context = seatingChartUpload
			? document.getElementsByClassName('variant-slots-list-wrapper')[0]
			: window;

		if (context)
			context.removeEventListener('scroll', this.onScrollChanged);

		const scrollingWrapper = document.getElementsByClassName(
			'variant-slots-scrolling-wrapper',
		)[0];
		if (scrollingWrapper)
			scrollingWrapper.removeEventListener(
				'transitionend',
				this.onScrollChanged,
			);
	};

	updateScrollIndicatorState = () => {
		const {
			topHiddenVariant,
			bottomHiddenVariant,
		} = this.getHiddenVariants();

		if (this.scrollIndicator) {
			if (!topHiddenVariant && !bottomHiddenVariant) {
				this.scrollIndicator.classList.add('hidden');
			} else {
				this.scrollIndicator.classList.remove('hidden');

				if (topHiddenVariant && !bottomHiddenVariant) {
					this.scrollIndicator.classList.add('to-top');
				} else {
					this.scrollIndicator.classList.remove('to-top');
				}
			}
		}
	};

	productSvg = require('../../../static/svg/product.svg');

	render() {
		const { pricing, onRemoveClickedTour, clickedTourId } = this.props;

		// if the schedule is common for all variants it will be shown outside
		// at a common place other wise inside each variant
		const commonScheduleInfo = this.getCommonScheduleInfo();
		const showIndividualScheduleInfo = !commonScheduleInfo;
		const variantSlotsListProps = this.getVariantSlotsListProps(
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
				<VariantSlotsList {...variantSlotsListProps} />
				<div
					className='scroll-indicator hidden'
					onClick={this.onScrollIndicatorClicked}
					ref={node => {
						this.scrollIndicator = node;
					}}
				>
					<div className='scroll-indicator-inner'>
						<EmbedSvg path={this.productSvg} symbolID='downArrow' />
					</div>
				</div>
			</div>
		);
	}
}

export default SlotSelection;
