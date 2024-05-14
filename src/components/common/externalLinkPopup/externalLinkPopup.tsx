import { ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Head from 'next/head';

import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import Conditional from '../conditional';
import Modal from '../modal';
import { InlineLoader } from '../pageLoader/styles';

import {
	DrawerWrapper,
	ExternalLinkPopupWrapper,
	LoaderContainer,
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
	const [onIframeLoad, setOnIframeLoad] = useState(false);
	const [canClose, setCanClose] = useState(false);

	const root = useRef<HTMLDivElement>();
	const linkType = getLinkType(href.toLowerCase());

	const isMobile = !PlatformUtils.isDesktop();

	const openModal = debounce(() => {
		setIsOpen(true);

		trackEvent({
			eventName: ANALYTICS_EVENTS.VARIANT_CARD_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: linkType,
			...metadata,
		});
		setTimeout(() => {
			setCanClose(true);
		}, 500);
	}, 200);
	const closeModal = () => {
		if (canClose) {
			setIsOpen(false);
			setCanClose(false);
		}
	};
	const header = (
		<ModalHeader>
			<span className='modal-header'>{externalLinkPopupHeader}</span>
		</ModalHeader>
	);

	useEffect(() => {
		const showMwebSwipeSheet = linkType !== LINK_TYPES.PDF;
		const rootDiv = document.getElementById('modal-root') as HTMLDivElement;

		if (rootDiv && (!isMobile || showMwebSwipeSheet)) {
			root.current = rootDiv;
			setRenderPopup(true);
		}
	}, []);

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
			<Head>
				<link rel='preconnect' href={href} />
				<link rel='preload' href={href} />
			</Head>
			{renderPopup && !isMobile && root.current
				? createPortal(
						<ModalWrapper>
							<Modal
								open={isOpen}
								onRequestClose={closeModal}
								showCloseButton
							>
								{externalLinkPopupHeader && header}
								<Conditional if={!onIframeLoad}>
									<LoaderContainer>
										<InlineLoader />
									</LoaderContainer>
								</Conditional>

								<iframe
									onLoad={() => setOnIframeLoad(true)}
									title='link'
									src={href}
									loading='eager'
								/>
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
									<Conditional if={!onIframeLoad}>
										<LoaderContainer>
											<InlineLoader />
										</LoaderContainer>
									</Conditional>
									<iframe
										title='link'
										src={href}
										onLoad={() => setOnIframeLoad(true)}
										loading='eager'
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
