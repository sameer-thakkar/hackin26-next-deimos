import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';

import { CancelSvg } from 'Assets/svg/product';
import Conditional from 'Components/common/conditional';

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
		const {
			visible,
			heading,
			children,
			isCategoriesModal,
			isFiltersModal,
		} = this.props;
		const contentClassName = classNames({
			'core-popup-slide-body': true,
			'modal-categories-selection': isCategoriesModal,
			'modal-filters-selection': isFiltersModal,
		});
		return (
			<div
				className={`core-popup-container ${
					visible ? 'core-popup-show' : ''
				}`}
			>
				<div className='core-popup-background' />
				<Conditional if={!(isCategoriesModal || isFiltersModal)}>
					<div className='core-popup-slide-header'>
						<span className='core-popup-slide-heading'>
							{heading}
						</span>
						<span onClick={this.clickEvent}>
							<CancelSvg />
						</span>
					</div>
				</Conditional>
				<div className={contentClassName}>
					<Conditional if={isCategoriesModal || isFiltersModal}>
						<div className={'top-notch'} />
					</Conditional>
					{children}
				</div>
			</div>
		);
	}
}

PopUpSlide.propTypes = {
	children: PropTypes.object,
	heading: PropTypes.string,
	visible: PropTypes.bool,
	onClose: PropTypes.func,
	isCategoriesModal: PropTypes.bool,
	isFiltersModal: PropTypes.bool,
};

export default PopUpSlide;
