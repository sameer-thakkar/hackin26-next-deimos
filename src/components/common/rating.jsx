import React from 'react';
import PropTypes from 'prop-types';
import Star from './star';
import { StartIcon } from 'Constants/descriptorSvg';

export default class Rating extends React.Component {
	static propTypes = {
		value: PropTypes.number.isRequired,
		fillColor: PropTypes.string,
		emptyColor: PropTypes.string,
		isMobile: PropTypes.bool,
	};
	shouldComponentUpdate(nextProps) {
		return (
			nextProps.value !== this.props.value ||
			nextProps.fillColor !== this.props.fillColor ||
			nextProps.emptyColor !== this.props.emptyColor
		);
	}
	getStars() {
		const { value, fillColor, emptyColor } = this.props;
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
				fillColor={fillColor}
				emptyColor={emptyColor}
			/>
		));
	}
	render() {
		const { isMobile } = this.props;
		if (isMobile)
			return (
				<div className='rating-container'>
					<StartIcon />
				</div>
			);
		return <div className='rating-container'>{this.getStars()}</div>;
	}
}
