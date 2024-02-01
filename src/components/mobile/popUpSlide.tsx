import React, { MutableRefObject, useRef, useState } from 'react';
import classNames from 'classnames';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { CancelSvg } from 'Assets/svg/product';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CorePopupSlideStyled = styled.div<{
	isSelectorModal?: boolean;
	$allowTouchEvents?: boolean;
	$fullHeight?: boolean;
}>`
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 999;
	visibility: hidden;
	transition: visibility 0.2s;

	&.core-popup-show {
		visibility: visible;

		.core-popup-background,
		.core-popup-slide-header {
			opacity: 1;
		}

		.core-popup-slide-body {
			transform: translate3d(0, 0, 0);
		}
	}

	.core-popup-slide-body {
		position: fixed;
		top: ${({ $fullHeight }) => ($fullHeight ? '6.5rem' : '')};
		bottom: 0;
		left: 0;
		background: ${colors.WHITE};
		height: ${({ $fullHeight }) =>
			$fullHeight ? 'calc(100% - 6.5rem)' : 'max-content'};
		width: 100%;
		transform: translate3d(0, 100%, 0);
		transition: 200ms linear;
	}

	.core-popup-slide-body {
		border-radius: 2rem 2rem 0px 0px;

		.selector-modal {
			height: 100%;
		}

		.selection-list {
			height: calc(100% - 9rem);
			overflow: auto;
			padding: 0 2.4rem;
		}

		.modal-header {
			width: 100vw;
		}

		.search-bar {
			height: 5.2rem;
			width: calc(100vw - 4.8rem);
			border-radius: 0.8rem;
			border: 1px solid ${colors.GREY_DS.G6};
			background: ${colors.WHITE};
			margin: 0 auto;

			.search-icon {
				margin: 0 1rem 0 1.8rem;
				width: 1.2rem;
				height: 1.2rem;
				fill: ${colors.GREY_DS.G2};
			}

			input {
				background: ${colors.WHITE};
				color: ${colors.GREY_DS.G4a};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			}
		}

		.selector-modal .close-icon {
			display: none;
		}

		.selector-modal {
			padding: 1.5rem 0 0;

			.selection-list-item {
				padding: 1.6rem 0;
				border-bottom: 1px solid ${colors.GREY_DS.G6};

				span {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
				}

				.selected-check {
					width: 2rem;
					height: 2rem;
				}
			}
		}
	}

	${({ $allowTouchEvents }) =>
		$allowTouchEvents &&
		`
		.core-popup-slide-body, .core-popup-background {
			touch-action: none;
		}
	`}
`;

const CorePopupSlideHeader = styled.div`
	position: absolute;
	left: 0;
	right: 0;
	padding: 2rem 2rem 0;
	opacity: 0;
	transition: 200ms linear;

	.core-popup-slide-heading {
		color: ${colors.WHITE};
		font-size: 2rem;
		line-height: 2.5rem;
	}

	svg {
		height: 2.5rem;
		width: 2.5rem;
		float: right;
		fill: ${colors.WHITE};
	}
`;

const CorePopupBackground = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	opacity: 0;
	background-color: rgba(0, 0, 0, 0.7);
	transition: 200ms linear;
`;

const TopNotch = styled.div`
	height: 0.4rem;
	width: 3.4rem;
	position: absolute;
	left: 50%;
	top: 0.6rem;
	border-radius: 1.2rem;
	background: ${colors.GREY_DS.G6};
	transform: translateX(-50%);
`;

const TopDragger = styled.div`
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	height: 2rem;
`;

type Props = {
	heading?: string;
	visible?: boolean;
	onClose?: (...args: any[]) => any;
	isCategoriesModal?: boolean;
	isFiltersModal?: boolean;
	isSelectorModal?: boolean;
	ContainerClassName?: string;
	children?: React.ReactNode;
	scrollContainerId?: string;
	allowTouchEvents?: boolean;
	fullHeight?: boolean;
};

const PopUpSlide = ({
	visible,
	heading,
	children,
	isCategoriesModal,
	isFiltersModal,
	isSelectorModal,
	ContainerClassName,
	onClose,
	scrollContainerId = '',
	allowTouchEvents,
	fullHeight = true,
}: Props) => {
	const [startY, setStartY] = useState(0);
	const [startTime, setStartTime] = useState<number | null>(null);
	const popupRef = useRef() as MutableRefObject<HTMLDivElement>;
	const topDraggerRef = useRef() as MutableRefObject<HTMLDivElement>;

	useBodyScrollLock(visible);

	const clickEvent = () => {
		if (onClose) {
			onClose();
		}
	};

	const onTouchStart = (event: React.TouchEvent) => {
		const { target } = event;
		const scrollContainer = document.getElementById(scrollContainerId);
		if (target !== topDraggerRef.current && scrollContainer?.scrollTop)
			return;

		setStartY(event.touches[0].clientY);
		setStartTime(Date.now());
	};

	const onTouchMove = (event: React.TouchEvent) => {
		const { target } = event;
		const scrollContainer = document.getElementById(scrollContainerId);
		if (target !== topDraggerRef.current && scrollContainer?.scrollTop) {
			popupRef.current.style.transform = '';
			return;
		}

		const deltaY = event.touches[0].clientY - startY;
		if (deltaY > 0) {
			popupRef.current.style.transform = `translateY(${deltaY}px)`;
		}
	};

	const onTouchEnd = (event: React.TouchEvent) => {
		const { target } = event;
		const scrollContainer = document.getElementById(scrollContainerId);
		if (target !== topDraggerRef.current && scrollContainer?.scrollTop) {
			popupRef.current.style.transform = '';
			return;
		}

		const { clientY } = event.changedTouches[0];
		const deltaY = clientY - startY;
		const velocity = deltaY / (Date.now() - startTime!);
		if (popupRef.current.clientHeight / 5 < deltaY || velocity > 3) {
			popupRef.current.style.transform = '';
			clickEvent();
		} else {
			popupRef.current.style.transform = '';
		}
		setStartY(0);
	};

	const contentClassName = classNames({
		'core-popup-slide-body': true,
		'modal-categories-selection': isCategoriesModal,
		'modal-filters-selection': isFiltersModal,
	});

	return (
		<CorePopupSlideStyled
			isSelectorModal
			$allowTouchEvents={allowTouchEvents}
			$fullHeight={fullHeight}
			className={`core-popup-container ${ContainerClassName} ${
				visible ? 'core-popup-show' : ''
			}`}
		>
			<CorePopupBackground
				className='core-popup-background'
				onClick={clickEvent}
			/>

			<Conditional
				if={!(isCategoriesModal || isFiltersModal || isSelectorModal)}
			>
				<CorePopupSlideHeader className='core-popup-slide-header'>
					<span className='core-popup-slide-heading'>{heading}</span>
					<span onClick={clickEvent}>
						<CancelSvg />
					</span>
				</CorePopupSlideHeader>
			</Conditional>
			<div
				ref={popupRef}
				className={contentClassName}
				onTouchStart={allowTouchEvents ? onTouchStart : () => {}}
				onTouchMove={allowTouchEvents ? onTouchMove : () => {}}
				onTouchEnd={allowTouchEvents ? onTouchEnd : () => {}}
			>
				<TopDragger className='top-dragger' ref={topDraggerRef} />
				<Conditional
					if={isCategoriesModal || isFiltersModal || isSelectorModal}
				>
					<TopNotch />
				</Conditional>
				{children}
			</div>
		</CorePopupSlideStyled>
	);
};

export default PopUpSlide;
