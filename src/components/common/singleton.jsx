import React from 'react';
import PropTypes from 'prop-types';

/**
 *
 * @author pulkit
 */

class Singleton extends React.Component {
	static propTypes = {
		className: PropTypes.string,
		children: PropTypes.object,
	};

	shouldComponentUpdate() {
		return false;
	}

	render() {
		return (
			<div className={`singleton-class ${this.props.className || ''}`}>
				{this.props.children}
			</div>
		);
	}
}

export default Singleton;
