import React from 'react';
import PropTypes from 'prop-types';
import { RATING_LEVEL } from 'Constants/constants';

export default class RatingBar extends React.Component {
	static propTypes = {
		rating: PropTypes.number.isRequired,
		count: PropTypes.number.isRequired,
		totalCount: PropTypes.number.isRequired,
	};
	state = {};
	getBaseLength = () => `${100}%`;
	getFillLength = () => {
		let length = (100 * this.props.count) / this.props.totalCount;
		if (length <= 4 && length !== 0) {
			length = 4;
		}
		return `${length}%`;
	};
	render() {
		return (
			<div className='rating-bar'>
				<div className='rating-label'>
					<span>{RATING_LEVEL[this.props.rating]}</span>
				</div>
				<div className='rating-rod-wrapper'>
					<div className='rating-rod-base'>
						<div
							className='rating-rod-fill'
							style={{ width: this.getFillLength() }}
						/>
					</div>
				</div>
				<div className='rating-count'>
					<span>{this.props.count}</span>
				</div>
			</div>
		);
	}
}
