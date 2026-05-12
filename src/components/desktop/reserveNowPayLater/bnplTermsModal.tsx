import { useCallback, useState } from 'react';

import { Box, Link } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { infoPopupStyles } from 'Components/common/flexibleCancellation/flexibleCancellationInfo/style';
import Modal from 'Components/common/modal';
import RenderOneOf from 'Components/common/renderOneOf';
import { BnplTermsInfo } from 'Components/desktop/reserveNowPayLater/bnplTermsInfo';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

const BnplTermsModal = ({
	showBnplTermsInfo,
	closeModal,
}: {
	showBnplTermsInfo: boolean;
	closeModal: () => void;
}) => {
	const isMobile = !PlatformUtils.isDesktop();
	const handleCloseForModal = useCallback(
		(_data: any, event?: React.MouseEvent) => {
			event?.stopPropagation?.(); // Prevent event bubbling to parent elements
			closeModal();
		},
		[],
	);
	const handleCloseForInfoCta = useCallback((event?: React.MouseEvent) => {
		event?.stopPropagation?.(); // Prevent event bubbling to parent elements
		closeModal();
	}, []);

	return (
		<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
			<PopUpSlide
				visible={showBnplTermsInfo}
				fullHeight={false}
				onClose={closeModal}
				isSelectorModal={true}
				allowTouchEvents
				zIndex={1000}
			>
				<BnplTermsInfo onRequestClose={handleCloseForInfoCta} />
			</PopUpSlide>

			<Box as='div' className={infoPopupStyles}>
				<Modal
					open={showBnplTermsInfo}
					showCloseButton
					onRequestClose={handleCloseForModal}
					contentClassName={css({
						minHeight: '0 !important',
						maxWidth: '800px',
					})}
				>
					<BnplTermsInfo onRequestClose={handleCloseForInfoCta} />
				</Modal>
			</Box>
		</RenderOneOf>
	);
};

const linkStyles = css({
	display: 'inline',

	'&:hover': {
		color: 'core.grey.900 !important',
	},
});

export const BnplTermsLink = () => {
	const intl = useIntlAdapter();
	const [isModalOpen, setIsModalOpen] = useState(false);

	const handleCloseModal = useCallback(() => {
		setIsModalOpen(false);
	}, []);

	const handleOpenModal = useCallback((event: React.MouseEvent) => {
		event.stopPropagation(); // Prevent event bubbling to parent elements
		setIsModalOpen(true);

		trackEvent({
			eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: 'Know more.',
		});
	}, []);

	return (
		<>
			<Link
				as='button'
				onClick={handleOpenModal}
				size={'regular'}
				data-qa-marker='rnpl-checkout-know-more-link'
				text={`${intl.t('RESERVE_NOW_PAY_LATER.KNOW_MORE')}.`}
				className={linkStyles}
			/>
			<BnplTermsModal
				showBnplTermsInfo={isModalOpen}
				closeModal={handleCloseModal}
			/>
		</>
	);
};
