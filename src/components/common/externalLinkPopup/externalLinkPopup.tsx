import { ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import Conditional from '../conditional';
import Modal from '../modal';

import {
	DrawerWrapper,
	ExternalLinkPopupWrapper,
	ModalHeader,
	ModalWrapper,
} from './styles';

interface ExternalLinkPopupWrapperProps {
	href: string;
	children: ReactNode;
	externalLinkPopupHeader?: string;
	metadata?: Record<string, any>;
}

const LINK_TYPES = {
	PDF: 'PDF',
	MAP: 'Maps',
	Image: 'Images',
	OTHER: 'Other',
};

const getLinkType = (link: string) => {
	if (link.includes('pdf')) return LINK_TYPES.PDF;
	else if (link.includes('google.com/maps') || link.includes('goo.gl/maps'))
		return LINK_TYPES.MAP;
	else if (/\.(jpeg|jpg|svg)$/i.test(link)) return LINK_TYPES.Image;
	else return LINK_TYPES.OTHER;
};

export const ExternalLinkPopup = ({
	href,
	children,
	externalLinkPopupHeader,
	metadata = {},
}: ExternalLinkPopupWrapperProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const [renderPopup, setRenderPopup] = useState(false);
	const root = useRef<HTMLDivElement>();
	const linkType = getLinkType(href.toLowerCase());

	const isMobile = !PlatformUtils.isDesktop();

	const openModal = () => {
		setIsOpen(true);

		trackEvent({
			eventName: ANALYTICS_EVENTS.VARIANT_CARD_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: linkType,
			...metadata,
		});
	};
	const closeModal = () => setIsOpen(false);
	const header = (
		<ModalHeader>
			<span className='modal-header'>{externalLinkPopupHeader}</span>
		</ModalHeader>
	);

	useEffect(() => {
		const rootDiv = document.getElementById('modal-root') as HTMLDivElement;
		const showMwebSwipeSheet =
			Boolean(PlatformUtils.isIPhone()) ||
			PlatformUtils.isFirefox(navigator.userAgent) ||
			linkType !== LINK_TYPES.PDF;

		if (root && (!isMobile || showMwebSwipeSheet)) {
			root.current = rootDiv;
			setRenderPopup(true);
		}
	}, [root]);

	return (
		<ExternalLinkPopupWrapper>
			<a
				className='text-content'
				href={!renderPopup ? href : undefined}
				onClick={renderPopup ? openModal : undefined}
				target='_blank'
				rel='noreferrer'
			>
				{children}
			</a>
			{renderPopup && !isMobile && root.current
				? createPortal(
						<ModalWrapper>
							<Modal
								open={isOpen}
								onRequestClose={closeModal}
								showCloseButton
							>
								{externalLinkPopupHeader && header}
								<iframe title='link' src={href} />
							</Modal>
						</ModalWrapper>,
						root.current,
				  )
				: null}
			{renderPopup && isMobile && root.current
				? createPortal(
						<Conditional if={isOpen}>
							<DrawerWrapper>
								<SlideUpPopup
									visible={isOpen}
									onClose={closeModal}
									hideScrollBar={true}
									showHeading={true}
									popupHeight='calc(100% - 6.4rem)'
									heading={externalLinkPopupHeader}
									closeBtnDimensions={20}
								>
									<embed
										title='link'
										src={`${href}#view=FitH`}
										style={{ width: '100%' }}
									/>
								</SlideUpPopup>
							</DrawerWrapper>
						</Conditional>,
						root.current,
				  )
				: null}
		</ExternalLinkPopupWrapper>
	);
};
