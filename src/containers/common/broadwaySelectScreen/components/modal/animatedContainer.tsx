import React, { useEffect, useRef, useState } from 'react';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import TYPE_LABELS from 'Static/typography/labels';

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	width?: any;
	children: React.ReactNode;
	alertComponent?: React.ReactNode;
}

const ModalContainer = styled.div<{ isOpen: boolean }>`
	display: ${({ isOpen }) => (isOpen ? 'block' : 'none')};
	position: fixed;
	top: 50%;
	left: 50%;
	border-radius: 8px;
	transform: translate(-50%, -50%);
	background: white;
	box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
	overflow: hidden;
	z-index: 1000;
`;

const Backdrop = styled.div<{ isOpen: boolean }>`
	display: ${({ isOpen }) => (isOpen ? 'block' : 'none')};
	position: fixed;
	top: 0;
	left: 0;
	width: 100vw;
	height: 100vh;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
`;

const ContentWrapper = styled.div`
	width: fit-content;
	min-width: 400px;
	.modal-content-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		${getRemValuesForStyling({ 'margin-bottom': 16 }, true)}
	}
	.modal-content-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}
`;

const AnimatedModal: React.FC<ModalProps> = ({
	isOpen,
	onClose,
	children,
	width,
	alertComponent,
}) => {
	const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
	const contentRef = useRef<HTMLDivElement | null>(null);

	useBodyScrollLock(isOpen);

	useEffect(() => {
		if (!contentRef.current) return;

		const resizeObserver = new ResizeObserver(entries => {
			const { contentRect } = entries[0];
			setDimensions({
				width: contentRect.width,
				height: contentRect.height,
			});
		});

		resizeObserver.observe(contentRef.current);

		return () => {
			resizeObserver.disconnect();
		};
	}, []);

	return (
		<>
			<Backdrop isOpen={isOpen} onClick={onClose} />
			<ModalContainer
				isOpen={isOpen}
				style={{
					width: width ? width : `${dimensions.width}px`,
					height: `${dimensions.height}px`,
				}}
			>
				<ContentWrapper ref={contentRef}>
					{alertComponent}
					{children}
				</ContentWrapper>
			</ModalContainer>
		</>
	);
};

export default AnimatedModal;
