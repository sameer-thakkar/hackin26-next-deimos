import type { FC } from 'react';
import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { InlineLoader } from 'Components/common/inlineLoader';
import SlimModal from 'Components/desktop/genericSlimModal';

import { useExternalIframe } from 'Hooks/useExternalIframe';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { BrandLoader } from '../brandLoader';
import Conditional from '../conditional';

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

export const ExternalIframeWrapper: FC<
	React.PropsWithChildren<ExternalIframeWrapperProps>
> = ({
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
				<SlimModal
					closeOnOverlayClick={false}
					width={isMobile ? '15rem' : '20rem'}
				>
					<LoadingModal $isMobile={isMobile}>
						<InlineLoader />
						<p>{strings.EXTERNAL_SEATMAP.LOADING_TEXT}</p>
					</LoadingModal>
				</SlimModal>
			</Conditional>
			<Conditional if={!iframeLoaded}>
				<BrandLoader isLoading zIndex={999} />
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

const LoadingModal = styled.div<{ $isMobile: boolean }>`
	background: ${colors.WHITE};
	border-radius: 0.75rem;
	height: ${props => (props.$isMobile ? '9.375rem' : '12.5rem')};
	width: ${props => (props.$isMobile ? '9.375rem' : '12.5rem')};
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
	gap: 1rem;
	padding: 1rem;
	text-align: center;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
`;
