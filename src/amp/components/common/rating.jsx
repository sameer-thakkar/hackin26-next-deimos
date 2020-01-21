import React from 'react';
import PropTypes from 'prop-types';
import Star from './star';

export default class Rating extends React.Component {
	static propTypes = {
		value: PropTypes.number.isRequired,
		fillColor: PropTypes.string,
		emptyColor: PropTypes.string,
	};
	shouldComponentUpdate(nextProps) {
		return (
			nextProps.value !== this.props.value ||
			nextProps.fillColor !== this.props.fillColor ||
			nextProps.emptyColor !== this.props.emptyColor
		);
	}
	getStars() {
		const value = this.props.value;
		const stars = [];
		for (let i = 1; i <= 5; i++) {
			let star = 0;
			if (value >= i) {
				star = 1;
			} else if (value < i - 1) {
				star = 0;
			} else {
				star = value - i + 1;
			}
			stars.push(star);
		}
		return stars.map((val, index) => (
			<Star
				fillValue={val}
				key={index}
				fillColor={this.props.fillColor}
				emptyColor={this.props.emptyColor}
			/>
		));
	}
	render() {
		return <div className='rating-container'>{this.getStars()}</div>;
	}
}
