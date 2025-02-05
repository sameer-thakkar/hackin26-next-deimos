import type { ReactElement } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';

import colors from 'Static/typography/colors';

const Layout = styled.div<{ $isVisible: boolean }>`
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 999;
	transition: visibility 500ms;
	visibility: ${({ $isVisible }) => ($isVisible ? 'visible' : 'hidden')};
`;

const OverlayBackground = styled.div<{ $isVisible: boolean }>`
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	opacity: ${({ $isVisible }) => ($isVisible ? '1' : '0')};
	background: rgba(0, 0, 0, 0.5);
	transition: 500ms cubic-bezier(0.7, 0, 0.3, 1);
`;

const Content = styled.div<{ $isVisible: boolean; $background?: string }>`
	position: fixed;
	width: 77%;
	bottom: 0;
	left: 50%;
	transform: translate(-50%, 100%);
	transition: 500ms cubic-bezier(0.7, 0, 0.3, 1);
	background: ${({ $background }) => $background ?? colors.WHITE};
	border-radius: 20px;

	${({ $isVisible }) =>
		$isVisible &&
		css`
			bottom: 50%;
			transform: translate(-50%, 50%);
		`}
`;

export const SlideUpModal = ({
	isVisible,
	onClose,
	background,
	children,
}: {
	isVisible: boolean;
	background?: string;
	onClose: () => void;
	children: ReactElement;
}) => {
	useBodyScrollLock(isVisible);

	return (
		<Layout $isVisible={isVisible}>
			<OverlayBackground $isVisible={isVisible} onClick={onClose} />
			<Content $isVisible={isVisible} $background={background}>
				{children}
			</Content>
		</Layout>
	);
};
