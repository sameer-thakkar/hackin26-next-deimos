import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';
import DateUtils from 'Utils/dateUtils';

class TimeRange extends React.Component {
	static propTypes = {
		timeRange: PropTypes.object.isRequired,
		isChecked: PropTypes.bool.isRequired,
		onClick: PropTypes.func.isRequired,
	};

	constructor(props) {
		super(props);
		this.tourListPageSVG = require('../../../static/svg/tour-list-page.svg');
	}

	getTimeRangeText() {
		const { from, to } = this.props.timeRange;
		if (to) {
			return `${DateUtils.formatTime(from)} to ${DateUtils.formatTime(
				to,
			)}`;
		}
		// else
		return `${DateUtils.formatTime(from)} onwards`;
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
					<EmbedSvg
						path={this.tourListPageSVG}
						symbolID='check-mark'
					/>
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
