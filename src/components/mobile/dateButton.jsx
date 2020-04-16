import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import { notify } from 'Components/core/common/notify';
/* Const */
import { strings } from 'Constants/strings';
/* Comp */
import Lspan from 'Components/core/common/localizedTags/localizedSpan';

// const displayMode = {AVAILABLE, UNAVAILABLE, SOLD_OUT};

class DateButton extends React.PureComponent {
	static propTypes = {
		date: PropTypes.object.isRequired, // Moment date object
		isAvailable: PropTypes.bool.isRequired,
		isSoldOut: PropTypes.bool.isRequired,
		showMonth: PropTypes.bool.isRequired,
		isHighlighted: PropTypes.bool.isRequired,
		onClick: PropTypes.func,
		id: PropTypes.string.isRequired,
	};

	onClick = () => {
		const { id, isAvailable, onClick } = this.props;
		if (isAvailable) {
			if (onClick) onClick(id);
		} else {
			notify.show('Unavailable on this date', 'info', 2000);
		}
	};
	/* If the first available date is today or tomorrow, replace day with it
	 * */
	getDayName = momentDate => {
		const today = moment().startOf('day');
		const tomorrow = today
			.clone()
			.add(1, 'days')
			.startOf('day');
		if (momentDate.isSame(today, 'd')) {
			return strings.VPDB_TODAY;
		}
		if (momentDate.isSame(tomorrow, 'd')) {
			return strings.VPDB_TOM;
		}
		return momentDate.format('ddd').replace('.', '');
	};

	render() {
		const { isAvailable, isHighlighted: isSelected } = this.props;
		return (
			<div className='date-button-container'>
				<Lspan className='month-text'>
					{this.props.showMonth
						? this.props.date.format("MMM 'YY")
						: null}
				</Lspan>
				<div
					className={`date-button-wrapper ${
						isSelected ? 'selected' : ''
					}`}
					onClick={this.onClick}
				>
					<Lspan
						className={`day-name ${isSelected ? 'selected' : ''} ${
							isAvailable ? '' : 'unavailable'
						}`}
					>
						{this.getDayName(this.props.date).toUpperCase()}
					</Lspan>
					<span
						className={`date-number ${
							isSelected ? 'selected' : ''
						} ${isAvailable ? '' : 'unavailable'}`}
					>
						{this.props.date.format('D')}
					</span>
				</div>
			</div>
		);
	}
}

export default DateButton;
