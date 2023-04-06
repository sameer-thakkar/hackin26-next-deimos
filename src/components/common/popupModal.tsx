import React from 'react';

import { hideModal } from 'Utils/modalUtils';

import DangerousHTML from './dangerousHTML';

type Props = {
	modalHtml?: string;
	modalClass?: string;
};

class PopupModal extends React.Component<Props> {
	shouldComponentUpdate() {
		return false;
	}

	stopPropagation = (event: any) => {
		event.stopPropagation();
	};

	render() {
		return (
			<div className='modal-wrapper' onClick={hideModal}>
				<div className='modal-container'>
					<div className='popup-modal' onClick={this.stopPropagation}>
						<span className='close-modal' onClick={hideModal}>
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
