import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { formatTime, getHumanReadableTime } from 'Utils/dateUtils';
import { getDistinctTimes } from 'Utils/pricingUtils';
import { getPricing, getProduct } from 'Utils/stateUtils';
import { getLocationObjectFromRouter, getTimeFromUrl } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

import HorizontalScroll from '../common/horizontalScroll';
import { notify } from '../common/notify';

type FilterTimeProps = {
	product?: any;
	pricing?: any;
	date?: string;
	filteredTime?: string;
	location?: any;
	onTimeChange?: (...args: any[]) => any;
	autoSelect?: boolean;
};

class FilterTime extends React.Component<FilterTimeProps> {
	componentDidMount() {
		const {
			pricing,
			location,
			filteredTime,
			autoSelect,
			date,
			onTimeChange,
		} = this.props;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		const timeFromUrl = getTimeFromUrl(location);
		if (!filteredTime) {
			if (timeFromUrl) {
				if (allTimes.includes(timeFromUrl)) {
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					onTimeChange(timeFromUrl);
				} else {
					const humanReadableTime = getHumanReadableTime(timeFromUrl);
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

	UNSAFE_componentWillReceiveProps(nextProps: any) {
		const { filteredTime, autoSelect } = nextProps;
		if (!filteredTime) {
			if (autoSelect) {
				this.autoSelectFirstTime(nextProps);
			}
		}
	}

	onFilterTimeClick = ({ time, defaultSelection }: any) => {
		const {
			filteredTime,
			autoSelect,
			onTimeChange,
			product: { id },
		} = this.props;
		if (filteredTime === time && !autoSelect) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onTimeChange({ id, time: null, defaultSelection });
		} else {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onTimeChange({ id, time, defaultSelection });
		}
	};

	getFilterTimes = (times: any) =>
		times.map((time: any, index: any) => (
			<div
				className={`filter-time ${
					time === this.props.filteredTime ? 'selected' : ''
				}`}
				key={index}
				onClick={() => this.onFilterTimeClick({ time })}
			>
				<span>{formatTime(time)}</span>
			</div>
		));

	autoSelectFirstTime = (nextProps: any) => {
		const { pricing, date } = nextProps;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
		if (allTimes.length >= 1) {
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
		if (allTimes.length === 1) {
			this.onFilterTimeClick({
				time: allTimes?.[0],
				defaultSelection: true,
			});
		}
	};

	render() {
		const { pricing, date } = this.props;
		const { availabilities } = pricing;
		const allTimes = getDistinctTimes(availabilities, { date });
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
						{this.getFilterTimes(allTimes)}
					</HorizontalScroll>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.router.query.id),
	pricing: getPricing(state, ownProps.router.query.id),
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
});

export default withRouter(connect(mapStateToProps)(FilterTime));
