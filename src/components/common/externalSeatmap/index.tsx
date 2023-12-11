import React, { FC } from 'react';
import styled from 'styled-components';

import SlimModal from 'Components/desktop/genericSlimModal';

import { useExternalIframe } from 'Hooks/useExternalIframe';

import Conditional from '../conditional';
import PageLoader from '../pageLoader';
import { InlineLoader } from '../pageLoader/styles';

import { EventDetails } from './eventDetails';
import { IframeWrapper } from './styles';

interface ExternalIframeWrapperProps {
	id: string;
	isMobile: boolean;
	onEditClick: () => void;
	externalSeatmapHtml: string;
	iframeLoadingStartTime: number;
	iframeLoaded: boolean;
	setIframeLoaded: any;
}

export const ExternalIframeWrapper: FC<ExternalIframeWrapperProps> = ({
	id,
	isMobile,
	onEditClick,
	externalSeatmapHtml,
	iframeLoadingStartTime,
	iframeLoaded,
	setIframeLoaded,
}) => {
	const { iframeRef, reservationLoading } = useExternalIframe(
		id,
		isMobile,
		externalSeatmapHtml,
		iframeLoadingStartTime,
		iframeLoaded,
		setIframeLoaded,
	);

	return (
		<>
			<Conditional if={reservationLoading}>
				<SlimModal closeOnOverlayClick={false} width='20rem'>
					<LoadingModal>
						<InlineLoader />
					</LoadingModal>
				</SlimModal>
			</Conditional>
			<Conditional if={!iframeLoaded}>
				<PageLoader />
			</Conditional>
			<IframeWrapper>
				<Conditional if={iframeLoaded && !isMobile}>
					<EventDetails onEditClick={onEditClick} />
				</Conditional>
				<iframe id='seatmap' ref={iframeRef} title='External Seatmap' />
			</IframeWrapper>
		</>
	);
};

const LoadingModal = styled.div`
	background: white;
	border-radius: 1.2rem;
	height: 20rem;
	display: flex;
	align-items: center;
	justify-content: center;
`;
