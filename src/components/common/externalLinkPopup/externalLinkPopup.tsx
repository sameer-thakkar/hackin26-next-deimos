import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import Head from 'next/head';

import Button from '@headout/aer/src/atoms/Button';
import Image from '@headout/aer/src/atoms/Image';

import { InlineLoader } from 'Components/common/inlineLoader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import Conditional from '../conditional';
import Modal from '../modal';

import {
	DrawerWrapper,
	ExternalLinkPopupWrapper,
	LoaderContainer,
	ModalHeader,
	ModalWrapper,
} from './styles';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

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
	else if (/\.(jpeg|jpg|svg|png|webp)$/i.test(link)) return LINK_TYPES.Image;
	else return LINK_TYPES.OTHER;
};

const ANIMATION_TIMER = 200;

const ExternalLinkPopup = ({
	href,
	children,
	externalLinkPopupHeader,
	metadata = {},
}: ExternalLinkPopupWrapperProps) => {
	const intl = useIntlAdapter();
	const [isOpen, setIsOpen] = useState(false);
	const [canRenderPopup, setCanRenderPopup] = useState(false);
	const [onIframeLoad, setOnIframeLoad] = useState(false);
	const [canClose, setCanClose] = useState(false);
	const [pdfCorsDisabled, setPdfCorsDisabled] = useState(false);
	const [numberOfPages, setNumberOfPages] = useState(0);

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
	}, ANIMATION_TIMER);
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

	const loader = (
		<LoaderContainer>
			<InlineLoader />
		</LoaderContainer>
	);

	useEffect(() => {
		if (!href) return;
		if (href.includes('cdn-imgix.headout.com')) {
			setCanRenderPopup(true);
			return;
		}
		(async () => {
			try {
				const response = await fetch(
					`/feapi/iframe-cors-check?url=${href}&origin=${window.location.origin}`,
				);
				const { canEmbed } = await response.json();
				setCanRenderPopup(canEmbed);
			} catch (e) {
				setCanRenderPopup(false);
				setPdfCorsDisabled(true);
			}
		})();
	}, [href]);

	useEffect(() => {
		const rootDiv = document.getElementById('modal-root') as HTMLDivElement;
		if (rootDiv) {
			root.current = rootDiv;
			setCanRenderPopup(true);
		}
	}, []);

	useEffect(() => {
		if (!(linkType === LINK_TYPES.PDF && isMobile)) return;
		const observer = new MutationObserver(mutationsList => {
			for (const mutation of mutationsList) {
				if (mutation.type === 'childList') {
					const parentDocument =
						document.querySelector('.pdf-document');
					if (parentDocument) {
						const elements: NodeListOf<HTMLCanvasElement> =
							document.querySelectorAll(
								'.react-pdf__Page__canvas',
							);

						elements.forEach((element: HTMLCanvasElement) => {
							element.style.height = 'auto';
						});
						break;
					}
				}
			}
		});

		observer.observe(document.body, {
			childList: true,
			subtree: true,
		});

		return () => {
			observer.disconnect();
		};
	}, []);

	const componentToRender = useMemo(() => {
		if (linkType === LINK_TYPES.Image) {
			return (
				<Image src={href} alt={`${externalLinkPopupHeader} image`} />
			);
		} else if (linkType === LINK_TYPES.PDF && isMobile) {
			return (
				<>
					<Document
						file={href}
						className='pdf-document'
						onLoadSuccess={({ numPages }: { numPages: number }) =>
							setNumberOfPages(numPages)
						}
						loading={loader}
						error={
							<div className='error'>
								<Button
									size='medium'
									color='purps'
									variant='primary'
									text={intl.t(
										'ATTRACTION_TRACKER_PAGE.OPEN_IN_NEW_TAB',
									)}
									onClick={() => {
										window.open(
											href,
											'_blank',
											'noopener,noreferrer',
										);
									}}
								/>
							</div>
						}
					>
						{Array.from(new Array(numberOfPages), (_, index) => (
							<Page
								key={`page_${index + 1}`}
								pageNumber={index + 1}
							/>
						))}
					</Document>
				</>
			);
		} else {
			return (
				<>
					<Conditional if={!onIframeLoad}>{loader}</Conditional>

					<iframe
						onLoad={() => setOnIframeLoad(true)}
						title='link'
						src={href}
						loading='eager'
					/>
				</>
			);
		}
	}, [href, onIframeLoad, linkType, externalLinkPopupHeader, numberOfPages]);

	const enablePopup =
		linkType === LINK_TYPES.PDF
			? !(pdfCorsDisabled && isMobile) && canRenderPopup
			: canRenderPopup;

	return (
		<ExternalLinkPopupWrapper>
			<a
				className='text-content'
				href={!enablePopup ? href : undefined}
				onClick={enablePopup ? openModal : undefined}
				target='_blank'
				rel='noreferrer'
			>
				{children}
			</a>
			<Head>
				<link rel='preconnect' href={href} />
				<link rel='preload' href={href} />
			</Head>
			{canRenderPopup && !isMobile && root.current
				? createPortal(
						<ModalWrapper>
							<Modal
								open={isOpen}
								onRequestClose={closeModal}
								showCloseButton
							>
								{externalLinkPopupHeader && header}
								{componentToRender}
							</Modal>
						</ModalWrapper>,
						root.current,
				  )
				: null}
			{canRenderPopup && isMobile && root.current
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
									{componentToRender}
								</SlideUpPopup>
							</DrawerWrapper>
						</Conditional>,
						root.current,
				  )
				: null}
		</ExternalLinkPopupWrapper>
	);
};

export default ExternalLinkPopup;
