import React from 'react';
import PropTypes from 'prop-types';

class CustomFieldWrapper extends React.Component {
	static propTypes = {
		className: PropTypes.string.isRequired,
		children: PropTypes.node,
	};

	shouldComponentUpdate(nextProps) {
		return this.props.children !== nextProps.children;
	}

	render() {
		return (
			<div className={`outer-field-wrapper ${this.props.className}`}>
				<div className='field-wrapper'>{this.props.children}</div>
			</div>
		);
	}
}

export default CustomFieldWrapper;
