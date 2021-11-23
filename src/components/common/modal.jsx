import React from 'react';
import PropTypes from 'prop-types';

/**
 * This is a core modal component
 * The show/hide animation styles can be overridden via a combination of
 * "containerClassName" and "containerHideClassName"
 */
class Modal extends React.Component {
	componentDidMount() {
		this.toggleBodyOverflow(this.props.open);
	}

	componentWillReceiveProps(nextProps) {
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
			window.document.body.className = window.document.body.className.replace(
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
		} = this.props;
		return preserveContent || open ? (
			<div
				className={`core-modal-container ${containerClassName} ${
					!open ? `core-modal-hide ${containerHideClassName}` : ''
				}`}
				onClick={e => {
					e.preventDefault();
					if (onRequestClose) {
						onRequestClose(e);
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
