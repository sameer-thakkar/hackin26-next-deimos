import React from 'react';
import PropTypes from 'prop-types';
import Modal from 'Utils/modalUtils';
import DangerousHTML from '../core/common/dangerousHTML';

class PopupModal extends React.Component {
	static propTypes = {
		modalHtml: PropTypes.string.isRequired,
		modalClass: PropTypes.string.isRequired,
	};

	shouldComponentUpdate() {
		return false;
	}

	stopPropagation = event => {
		event.stopPropagation();
	};

	render() {
		return (
			<div className='modal-wrapper' onClick={Modal.hideModal}>
				<div className='modal-container'>
					<div className='popup-modal' onClick={this.stopPropagation}>
						<span className='close-modal' onClick={Modal.hideModal}>
							&times;
						</span>
						<DangerousHTML
							className={this.props.modalClass}
							html={this.props.modalHtml}
						/>
					</div>
				</div>
			</div>
		);
	}
}

export default PopupModal;
