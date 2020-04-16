import React from 'react';
import PropTypes from 'prop-types';
import Modal from '../core/common/modal';

class ImageModal extends React.Component {
	static propTypes = {
		onClose: PropTypes.func.isRequired,
		onBodyClick: PropTypes.func.isRequired,
		isOpen: PropTypes.bool.isRequired,
		imageUrl: PropTypes.string.isRequired,
	};

	close = e => {
		e.preventDefault();
		this.props.onClose();
	};

	bodyClick = e => {
		if (e.target.className.trim() === 'image-modal-image') {
			this.props.onBodyClick();
		}
	};

	outsideClick = e => {
		if (e.target.className.trim() === 'core-modal-container') {
			this.close(e);
		}
	};

	render() {
		if (!this.props.isOpen) {
			return null;
		}
		return (
			<div className='image-modal-container' onClick={this.outsideClick}>
				<Modal
					open={this.props.isOpen}
					contentClassName='image-modal-content'
					onClick={this.outsideClick}
				>
					<div
						className='image-modal-wrapper'
						onClick={this.bodyClick}
					>
						<img
							alt='Offer'
							src={this.props.imageUrl}
							className='image-modal-image'
						/>
						<div className='image-modal-exit' onClick={this.close}>
							×
						</div>
					</div>
				</Modal>
			</div>
		);
	}
}

export default ImageModal;
