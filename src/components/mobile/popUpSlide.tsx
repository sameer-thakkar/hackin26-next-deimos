import React from 'react';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';

import { CancelSvg } from 'Assets/svg/product';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CorePopupSlideStyled = styled.div<{ isSelectorModal?: boolean }>`
	${({ isSelectorModal }) =>
		isSelectorModal &&
		`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 999;
    visibility: hidden;
		transition: visibility 0.2s;
	.core-popup-slide-body {
		border-radius: 2rem 2rem 0px 0px;

		.selector-modal {
			height: 100%;
		}

		.selection-list {
			height: calc(100% - 11.1rem);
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
			margin: 0 auto 0.8rem;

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
	}`}
`;

type Props = {
	heading?: string;
	visible?: boolean;
	onClose?: (...args: any[]) => any;
	isCategoriesModal?: boolean;
	isFiltersModal?: boolean;
	isSelectorModal?: boolean;
};

class PopUpSlide extends React.Component<Props> {
	/**
	 * Have commented the componentWillReceiveProps life cycle method as it was causing unintended issues.
	 * Need to discuss the initial implementation of this.
	 */
	// componentWillReceiveProps(nextProps) {
	// 	const { visible } = this.props;
	// 	if (visible !== nextProps.visible) {
	// 		removeBodyScroll(nextProps.visible);
	// 	}
	// }

	clickEvent = () => {
		const { onClose } = this.props;
		if (onClose) {
			onClose();
		}
	};

	render() {
		const {
			visible,
			heading,
			children,
			isCategoriesModal,
			isFiltersModal,
			isSelectorModal,
			// @ts-expect-error TS(2339): Property 'ContainerClassName' does not exist on ty... Remove this comment to see the full error message
			ContainerClassName,
		} = this.props;
		const contentClassName = classNames({
			'core-popup-slide-body': true,
			'modal-categories-selection': isCategoriesModal,
			'modal-filters-selection': isFiltersModal,
		});

		return (
			<CorePopupSlideStyled
				isSelectorModal
				className={`core-popup-container ${ContainerClassName} ${
					visible ? 'core-popup-show' : ''
				}`}
			>
				<div className='core-popup-background' />

				<Conditional
					if={
						!(
							isCategoriesModal ||
							isFiltersModal ||
							isSelectorModal
						)
					}
				>
					<div className='core-popup-slide-header'>
						<span className='core-popup-slide-heading'>
							{heading}
						</span>
						<span onClick={this.clickEvent}>
							<CancelSvg />
						</span>
					</div>
				</Conditional>
				<div className={contentClassName}>
					<Conditional
						if={
							isCategoriesModal ||
							isFiltersModal ||
							isSelectorModal
						}
					>
						<div className={'top-notch'} />
					</Conditional>
					{children}
				</div>
			</CorePopupSlideStyled>
		);
	}
}

export default PopUpSlide;
