import React from 'react';
import PropTypes from 'prop-types';

/**
 * Floating Action Button
 * @author shivi
 */

class FAB extends React.Component {
	static propTypes = {
		clickCallback: PropTypes.func,
		children: PropTypes.node,
		className: PropTypes.string,
	};
	clickEvent = () => {
		if (this.props.clickCallback) this.props.clickCallback();
	};
	render() {
		return (
			<div
				className={`core-fab ${this.props.className}`}
				onClick={this.clickEvent}
			>
				{this.props.children}
			</div>
		);
	}
}

FAB.defaultProps = {
	className: '',
};

export default FAB;
