import React from 'react';
import PropTypes from 'prop-types';

class ShadowHeading extends React.Component {
	static propTypes = {
		heading: PropTypes.string.isRequired,
		shadowHeading: PropTypes.string.isRequired,
		className: PropTypes.string.isRequired,
	};

	getShadowHeading() {
		return (
			<div className={`header-shadow-wrapper ${this.props.className}`}>
				<div className='header-shadow'>
					<span>{this.props.shadowHeading}</span>
				</div>
				<div className='header-title'>
					<h1>{this.props.heading}</h1>
				</div>
			</div>
		);
	}

	render() {
		return this.getShadowHeading();
	}
}

export default ShadowHeading;
