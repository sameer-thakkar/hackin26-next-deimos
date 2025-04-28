import { css } from '@headout/pixie/css';

import { infoPopupStyles } from 'Components/common/flexibleCancellation/flexibleCancellationInfo/style';
import Modal from 'Components/common/modal';
import { SaveCardDetailsInfo } from 'Components/common/paymentFields/saveCardCheckbox/saveCardInfo';
import RenderOneOf from 'Components/common/renderOneOf';
import PopUpSlide from 'Components/mobile/popUpSlide';

export const SaveCardDetailsModal = ({
	showSaveCardInfo,
	isMobile,
	closeModal,
}: {
	showSaveCardInfo: boolean;
	isMobile: boolean;
	closeModal: () => void;
}) => {
	return (
		<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
			<PopUpSlide
				visible={showSaveCardInfo}
				fullHeight={false}
				onClose={closeModal}
				isSelectorModal={true}
				allowTouchEvents
			>
				<SaveCardDetailsInfo
					isMobile={isMobile}
					onRequestClose={closeModal}
				/>
			</PopUpSlide>

			<div className={infoPopupStyles}>
				<Modal
					open={showSaveCardInfo}
					showCloseButton
					onRequestClose={closeModal}
					contentClassName={css({
						minHeight: '0 !important',
						maxWidth: '511px',
					})}
				>
					<SaveCardDetailsInfo
						isMobile={isMobile}
						onRequestClose={closeModal}
					/>
				</Modal>
			</div>
		</RenderOneOf>
	);
};
