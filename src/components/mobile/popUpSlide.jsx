import React from 'react';
import PropTypes from 'prop-types';
import { CancelSvg } from 'Assets/svg/product';

class PopUpSlide extends React.Component {
	/**
	 * Have commented the componentWillReceiveProps life cycle method as it was causing unintended issues.
	 * Need to discuss the initial implementation of this.
	 */
	// componentWillReceiveProps(nextProps) {
	// 	const { visible } = this.props;
	// 	if (visible !== nextProps.visible) {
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
		const { visible, heading, children } = this.props;
		return (
			<div
				className={`core-popup-container ${
					visible ? 'core-popup-show' : ''
				}`}
			>
				<div className='core-popup-background' />
				<div className='core-popup-slide-header'>
					<span className='core-popup-slide-heading'>{heading}</span>
					<span onClick={this.clickEvent}>
						<CancelSvg />
					</span>
				</div>
				<div className='core-popup-slide-body'>{children}</div>
			</div>
		);
	}
}

PopUpSlide.propTypes = {
	children: PropTypes.object,
	heading: PropTypes.string,
	visible: PropTypes.bool,
	onClose: PropTypes.func,
};

export default PopUpSlide;
