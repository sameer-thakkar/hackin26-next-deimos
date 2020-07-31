import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import PricingUtils from 'Utils/pricingUtils';
import DateUtils from 'Utils/dateUtils';
import { getLocationObjectFromRouter, getTimeFromUrl } from 'Utils/urlUtils';
import HorizontalScroll from '../common/horizontalScroll';
import StateUtils from 'Utils/stateUtils';
import { notify } from '../common/notify';
import { strings } from 'Constants/strings';

class FilterTime extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		date: PropTypes.string.isRequired,
		filteredTime: PropTypes.string,
		location: PropTypes.object,
		onTimeChange: PropTypes.func.isRequired,
		autoSelect: PropTypes.bool,
	};

	componentDidMount() {
		const {
			pricing,
			location,
			filteredTime,
			autoSelect,
			date,
			onTimeChange,
		} = this.props;
		const { inventoryList } = pricing;
		const allTimes = PricingUtils.getDistinctTimes(inventoryList, { date });
		const timeFromUrl = getTimeFromUrl(location);
		if (!filteredTime) {
			if (timeFromUrl) {
				if (allTimes.includes(timeFromUrl)) {
					onTimeChange(timeFromUrl);
				} else {
					const humanReadableTime = DateUtils.getHumanReadableTime(
						timeFromUrl,
					);
					notify.show(
						strings.formatString(
							strings.VP_TICKET_UNAVAILABLE.withDate,
							humanReadableTime,
						),
						'info',
						3000,
					);
				}
			} else if (autoSelect) {
				this.autoSelectFirstTime(this.props);
			} else {
				this.tryAutoSelect(this.props);
			}
		}
	}

	componentWillReceiveProps(nextProps) {
		const { filteredTime, autoSelect } = nextProps;
		if (!filteredTime) {
			if (autoSelect) {
				this.autoSelectFirstTime(nextProps);
			}
		}
	}

	onFilterTimeClick = time => {
		const {
			filteredTime,
			autoSelect,
			onTimeChange,
			product: { id },
		} = this.props;
		if (filteredTime === time && !autoSelect) {
			onTimeChange({ id, time: null });
		} else {
			onTimeChange({ id, time });
		}
	};

	getFilterTimes = times =>
		times.map((time, index) => (
			<div
				className={`filter-time ${
					time === this.props.filteredTime ? 'selected' : ''
				}`}
				key={index}
				onClick={() => this.onFilterTimeClick(time)}
			>
				<span>{DateUtils.formatTime(time)}</span>
			</div>
		));

	autoSelectFirstTime = nextProps => {
		const { pricing, date } = nextProps;
		const { inventoryList } = pricing;
		const allTimes = PricingUtils.getDistinctTimes(inventoryList, { date });
		if (allTimes.size >= 1) {
			this.onFilterTimeClick(allTimes.first());
		}
	};

	tryAutoSelect = nextProps => {
		const { pricing, date } = nextProps;
		const { inventoryList } = pricing;
		const allTimes = PricingUtils.getDistinctTimes(inventoryList, { date });
		if (allTimes.size === 1) {
			this.onFilterTimeClick(allTimes.first());
		}
	};

	render() {
		const { pricing, date } = this.props;
		const { inventoryList } = pricing;
		const allTimes = PricingUtils.getDistinctTimes(inventoryList, { date });
		const settings = {
			className: 'time-listing',
			elementsToSlide: 5,
			itemsInView: 5,
			arrowProps: {
				scaleX: 0.22221979,
				scaleY: 0.22221979,
				translateX: -2.1387033,
				translateY: -1.8887697,
				height: 18,
				width: 18,
			},
		};
		return (
			<div className='filter-time-wrapper'>
				<div className='filter-time-list-wrapper'>
					<HorizontalScroll {...settings}>
						{this.getFilterTimes(allTimes).toArray()}
					</HorizontalScroll>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.router.query.id),
	pricing: StateUtils.getPricing(state, ownProps.router.query.id),
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
});

export default withRouter(connect(mapStateToProps)(FilterTime));
