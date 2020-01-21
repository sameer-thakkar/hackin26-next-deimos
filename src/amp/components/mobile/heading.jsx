import React from 'react';
import PropTypes from 'prop-types';

class Heading extends React.Component {
	static propTypes = {
		heading: PropTypes.string.isRequired,
		headingDesc: PropTypes.string,
		className: PropTypes.string.isRequired,
	};

	getHeading = () => (
		<div className={`heading-wrapper ${this.props.className}`}>
			<h3 className='heading'>
				<span className='heading-spacing' />
				{this.props.heading}
			</h3>
			{this.props.headingDesc ? (
				<p className='heading-desc'>{this.props.headingDesc}</p>
			) : null}
		</div>
	);

	render() {
		return this.getHeading();
	}
}

export default Heading;
