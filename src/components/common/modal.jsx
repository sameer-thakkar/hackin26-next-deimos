import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { MODAL_CLOSE_REASON } from 'Constants/constants';

const CloseButton = styled.div`
	height: 2.4rem;
	width: 2.4rem;
	z-index: 2;
	position: absolute;
	top: 2.4rem;
	right: 1.2rem;
	margin: 0.8rem;
	cursor: pointer;
`;

/**
 * This is a core modal component
 * The show/hide animation styles can be overridden via a combination of
 * "containerClassName" and "containerHideClassName"
 */
class Modal extends React.Component {
	componentDidMount() {
		this.toggleBodyOverflow(this.props.open);
	}

	UNSAFE_componentWillReceiveProps(nextProps) {
		this.toggleBodyOverflow(nextProps.open);
	}

	componentWillUnmount() {
		this.toggleBodyOverflow(false);
	}

	bodyHasOverflowHidden() {
		return window.document.body.className.includes('overflow-hidden');
	}

	// Prevents scrolling background
	toggleBodyOverflow = isOpen => {
		if (isOpen === true && !this.bodyHasOverflowHidden()) {
			window.document.body.className +=
				window.document.body.className === ''
					? 'overflow-hidden'
					: ' overflow-hidden';
		} else if (!isOpen) {
			window.document.body.className =
				window.document.body.className.replace(
					/(?:\soverflow-hidden|overflow-hidden\s|^overflow-hidden)/,
					'',
				);
		}
	};

	render() {
		const {
			open,
			containerClassName,
			containerHideClassName,
			contentClassName,
			onRequestClose,
			children,
			preserveContent,
			dimensionsStyle,
			showCloseButton,
		} = this.props;
		return preserveContent || open ? (
			<div
				className={`core-modal-container ${containerClassName} ${
					!open ? `core-modal-hide ${containerHideClassName}` : ''
				}`}
				onClick={e => {
					e.preventDefault();
					if (onRequestClose) {
						onRequestClose(MODAL_CLOSE_REASON.CLICK_OUTSIDE, e);
					}
				}}
			>
				<div
					className={`core-modal-content ${contentClassName}`}
					onClick={e => {
						// need both as one was not enough
						e.stopPropagation();
						e.preventDefault();
					}}
					style={dimensionsStyle}
				>
					<Conditional if={showCloseButton}>
						<CloseButton
							onClick={() =>
								onRequestClose?.(
									MODAL_CLOSE_REASON.CLOSE_BUTTON,
								)
							}
						>
							<CloseIcon />
						</CloseButton>
					</Conditional>
					{children}
				</div>
			</div>
		) : null;
	}
}

Modal.propTypes = {
	containerClassName: PropTypes.string,
	containerHideClassName: PropTypes.string,
	contentClassName: PropTypes.string,
	open: PropTypes.bool,
	children: PropTypes.any,
	onRequestClose: PropTypes.func,
};

Modal.defaultProps = {
	containerClassName: '',
	containerHideClassName: '',
	contentClassName: '',
};

export default Modal;
