import React from 'react';
import PropTypes from 'prop-types';

class PopUpSmall extends React.Component {
	/**
	 * Have commented the componentWillReceiveProps life cycle method as it was causing unintended issues.
	 * Need to discuss the initial implementation of this.
	 */
	// componentWillReceiveProps(nextProps) {
	// 	const { visible } = this.props;
	// 	if (nextProps.visible !== visible) {
	// 		removeBodyScroll(nextProps.visible);
	// 	}
	// }

	clickEvent = () => {
		const { onClose } = this.props;
		if (onClose) {
			onClose();
		}
	};

	render() {
		return (
			<div
				className={`core-popup-container ${
					this.props.visible ? 'core-popup-show' : ''
				}`}
			>
				<div
					className='core-popup-background'
					onClick={this.clickEvent}
				/>
				<div className='core-popup-small-body'>
					{this.props.children}
				</div>
			</div>
		);
	}
}

PopUpSmall.propTypes = {
	children: PropTypes.array,
	visible: PropTypes.bool,
	onClose: PropTypes.func,
};

export default PopUpSmall;
