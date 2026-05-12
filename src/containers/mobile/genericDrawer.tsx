import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
/* eslint-disable-next-line no-restricted-imports */
import type { FlattenSimpleInterpolation } from 'styled-components';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { PayableWrapper } from 'Components/common/broadwayItineraryCard/style';
import Conditional from 'Components/common/conditional';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';

const GenericDrawerWrapper = styled.div<{
	visible: boolean;
	isOverHeader?: boolean;
}>`
	position: fixed;
	top: 0;
	left: 0;
	bottom: 0;
	right: 0;
	width: 100%;
	height: 100%;
	background: rgba(34, 34, 34, 0.4);
	// increasing zIndex w.r.t src/components/mobile/customHeader.tsx
	z-index: ${({ isOverHeader }) => (isOverHeader ? 100002 : 103)};
	display: ${({ visible }) => (visible ? `block` : `none`)};
`;

const GenericDrawerContainer = styled.div<{
	$containerStyles?: FlattenSimpleInterpolation | null;
	$isOverHeader?: boolean;
}>`
	position: fixed;
	width: 100%;
	bottom: -100%;
	left: 0;
	transition: bottom 0.4s;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	background-color: transparent;
	z-index: ${({ $isOverHeader }) => ($isOverHeader ? 100002 : 103)};

	&.active {
		bottom: 0%;
	}
	transition: all ease-in-out 0.4s;
	animation: flyIn 0.4s ease forwards;
	@keyframes flyIn {
		from {
			bottom: -100%;
		}
		to {
			bottom: 0;
		}
	}
	${({ $containerStyles }) => $containerStyles}
`;
export const ContentWrapper = styled.div`
	background-color: #ffffff;
	border-radius: 20px 20px 0px 0px;
	overflow: hidden;
	transition: all ease-in-out 0.4s;
`;

const CTAWrapper = styled.div<{ $hasVariantPrice?: boolean }>`
	background-color: ${colors.WHITE};
	padding: ${({ $hasVariantPrice }) =>
		!$hasVariantPrice
			? '0.75rem 1.5rem 1.5rem 1.5rem'
			: '0 1rem 1.5rem 1rem'};
`;

const ShadowWrapper = styled.div`
	box-shadow: 0px -2px 12px rgba(84, 84, 84, 0.1);
`;

const GenericDrawer = ({
	content,
	cta,
	isVisible,
	setIsVisible,
	children = null,
	asPortal = false,
	$containerStyles = null,
	onClose = () => {},
	onVisibilityChange,
	isOverHeader = false,
	timer = null,
	variantPrice = 0,
}: {
	content?: React.ReactNode;
	children?: React.ReactNode;
	cta?: React.ReactNode;
	isVisible?: boolean;
	setIsVisible?: Function;
	asPortal?: boolean;
	$containerStyles?: FlattenSimpleInterpolation | null;
	onClose?: Function;
	onVisibilityChange?: (arg: { isVisible: boolean }) => void;
	isOverHeader?: boolean;
	timer?: React.ReactNode | null;
	variantPrice?: any;
}) => {
	const intl = useIntlAdapter();
	const [visible, setVisible] = useState(isVisible ?? true);

	useEffect(() => {
		setVisible(isVisible ?? visible);

		if (onVisibilityChange) onVisibilityChange({ isVisible: visible });

		document.body.style.overflow = isVisible ? 'hidden' : '';

		return () => {
			if (!isVisible) document.body.style.overflow = '';
		};
	}, [isVisible]);

	if (!visible) return null;

	const drawerContents = (
		<>
			<GenericDrawerWrapper
				visible={visible}
				isOverHeader={isOverHeader}
				onClick={() => {
					if (onClose) onClose();
					setIsVisible && setIsVisible(false);
				}}
			></GenericDrawerWrapper>
			<GenericDrawerContainer
				$containerStyles={$containerStyles}
				className={visible ? 'active' : ''}
				$isOverHeader={isOverHeader}
			>
				<ContentWrapper className='drawer-content'>
					{content || children}
				</ContentWrapper>
				<Conditional if={cta}>
					<ShadowWrapper>
						<Conditional if={timer}>{timer}</Conditional>
						<CTAWrapper $hasVariantPrice={Boolean(variantPrice)}>
							<Conditional if={variantPrice}>
								<PayableWrapper $disableTopBorder={true}>
									<div>{intl.t('CP_TOTAL_PAYABLE')}</div>
									<div>{variantPrice}</div>
								</PayableWrapper>
							</Conditional>

							{cta}
						</CTAWrapper>
					</ShadowWrapper>
				</Conditional>
			</GenericDrawerContainer>
		</>
	);

	if (asPortal) {
		return createPortal(
			drawerContents,
			document.getElementById('modal-root') as HTMLElement,
		);
	} else {
		return drawerContents;
	}
};

export default GenericDrawer;
