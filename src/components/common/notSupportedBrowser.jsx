import React from 'react';
import Modal from '../core/common/modal';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

const NotSupportedPopUp = () => (
	<div>
		<div className='ghostViewNonSupported' />
		<Modal
			open
			containerClassName='non-supported-modal-container'
			contentClassName='non-supported-modal-content'
		>
			<div className='content-wrapper'>
				<div className='titleContainer'>
					<LSpan className='title'>
						{strings.NOT_SUPPORTED_POPUP.TITLE}
					</LSpan>
				</div>
				<div className='descriptionContainer'>
					<LSpan className='description'>
						{strings.NOT_SUPPORTED_POPUP.DESC}
					</LSpan>
				</div>
			</div>
		</Modal>
	</div>
);

export default NotSupportedPopUp;
