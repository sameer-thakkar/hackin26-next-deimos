import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TSavedCard } from 'src/types/pricing';

import { css } from '@headout/pixie/css';

import { infoPopupStyles } from 'Components/common/flexibleCancellation/flexibleCancellationInfo/style';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import PopUpSlide from 'Components/mobile/popUpSlide';
import MobileDeleteCardModal from 'Components/mobile/savedCards/mobileDeleteCardModal';

import PlatformUtils from 'Utils/platformUtils';

import { DesktopDeleteModal } from './desktopDeleteModal';

const isMobile = !PlatformUtils.isDesktop();

export const DeleteSavedCardModal = ({
	showModal,
	closeModal,
	deleteCard,
	isDeleting,
	deleteCardFromApi,
}: {
	showModal: boolean;
	closeModal: () => void;
	deleteCard: TSavedCard | null;
	onSuccess?: () => void;
	isDeleting: boolean;
	deleteCardFromApi: (cardId: string) => Promise<boolean>;
}) => {
	const root = useRef<HTMLDivElement>();
	const [canRenderPortal, setCanRenderPortal] = useState(false);

	useEffect(() => {
		const rootDiv = document.getElementById('modal-root') as HTMLDivElement;
		if (rootDiv) {
			root.current = rootDiv;
			setCanRenderPortal(true);
		}
	}, []);

	const handleDeleteCard = async () => {
		await deleteCardFromApi(deleteCard?.id as string);

		// Close modal regardless of success or failure
		closeModal();
	};

	// For mobile content
	const mobileContent = (
		<PopUpSlide
			visible={showModal}
			allowTouchEvents
			isSelectorModal={true}
			fullHeight={false}
			onClose={!isDeleting ? closeModal : undefined}
			data-qa-marker='saved-card-delete-modal-mobile'
		>
			<MobileDeleteCardModal
				closeModal={closeModal}
				onDeleteCard={handleDeleteCard}
				isDeleting={isDeleting}
				lastFourDigits={deleteCard?.lastFourDigits}
			/>
		</PopUpSlide>
	);

	// For desktop content
	const desktopContent = (
		<div
			className={infoPopupStyles}
			data-qa-marker='saved-card-delete-modal-desktop'
		>
			<Modal
				open={showModal}
				showCloseButton={!isDeleting}
				onRequestClose={!isDeleting ? closeModal : undefined}
				contentClassName={css({
					minHeight: '0 !important',
					maxWidth: '511px',
				})}
			>
				<DesktopDeleteModal
					closeModal={closeModal}
					onDeleteCard={handleDeleteCard}
					isDeleting={isDeleting}
					lastFourDigits={deleteCard?.lastFourDigits}
				/>
			</Modal>
		</div>
	);

	return (
		<>
			{canRenderPortal && root.current ? (
				createPortal(
					isMobile ? mobileContent : desktopContent,
					root.current,
				)
			) : (
				<RenderOneOf positionalConditions={[isMobile]}>
					{mobileContent}
					{desktopContent}
				</RenderOneOf>
			)}
		</>
	);
};
