import React from 'react';
import PropTypes from 'prop-types';
import { formatTime } from 'Utils/dateUtils';
import { CheckMarkSvg } from 'Assets/svg/tourListPage';

class TimeRange extends React.Component {
	static propTypes = {
		timeRange: PropTypes.object.isRequired,
		isChecked: PropTypes.bool.isRequired,
		onClick: PropTypes.func.isRequired,
	};

	constructor(props) {
		super(props);
	}

	getTimeRangeText() {
		const { from, to } = this.props.timeRange;
		if (to) {
			return `${formatTime(from)} to ${formatTime(to)}`;
		}
		// else
		return `${formatTime(from)} onwards`;
	}

	render() {
		const { name } = this.props.timeRange;
		return (
			<div className='time-range' onClick={this.props.onClick}>
				<div
					className={`time-range-checkbox ${
						this.props.isChecked ? 'checked' : ''
					}`}
				>
					<CheckMarkSvg />
				</div>
				<div className='time-range-info'>
					<div className='time-range-name'>
						<span>{name}</span>
					</div>
					<div className='time-range-desc'>
						<div className='time-range-text'>
							<span>{this.getTimeRangeText()}</span>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default TimeRange;
