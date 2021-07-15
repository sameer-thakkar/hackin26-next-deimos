/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { Set } from 'immutable';

/* Components */
import TimeRange from 'Components/common/timeRange';

/* Constants */
import { strings } from 'Constants/strings';

class TimeFilter extends React.Component {
	onTimeRangeClicked = ({ id }) => {
		const { filterTimes, onChange } = this.props;
		const newFilterTimes = filterTimes.has(id)
			? filterTimes.delete(id)
			: filterTimes.add(id);
		onChange(newFilterTimes);
	};

	getTimeRange() {
		return [
			{
				id: 'MORNING',
				name: strings.CPTF_MORNING,
				from: '07:00:00',
				to: '12:00:00',
			},
			{
				id: 'NOON',
				name: strings.CPTF_NOON,
				from: '12:00:00',
				to: '16:00:00',
			},
			{
				id: 'EVENING',
				name: strings.CPTF_EVE,
				from: '16:00:00',
				to: '19:00:00',
			},
			{
				id: 'NIGHT',
				name: strings.CPTF_NIGHT,
				from: '19:00:00',
				to: null,
			},
		];
	}

	mapTimeRangeToComp = timeRange => (
		<TimeRange
			key={timeRange.id}
			timeRange={timeRange}
			isChecked={this.props.filterTimes.has(timeRange.id)}
			onClick={() => this.onTimeRangeClicked(timeRange)}
		/>
	);

	render() {
		return (
			<div className='time-filter'>
				{this.getTimeRange().map(this.mapTimeRangeToComp)}
			</div>
		);
	}
}

TimeFilter.propTypes = {
	filterTimes: PropTypes.instanceOf(Set),
	onChange: PropTypes.func,
};

export default TimeFilter;
