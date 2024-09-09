import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const ToolTipWrapper = styled.div<{ hideOverflow: boolean }>`
	position: relative;
	height: 0;

	.core-tooltip-container {
		position: absolute;
		width: 330px;
		background-color: white;

		.core-tooltip:before {
			bottom: -0.375rem;
			left: 56% !important;
		}

		.core-tooltip {
			border-radius: 0.5rem;
			position: relative;
			padding: 0.9375rem 1.25rem;
			box-shadow: 0 2px 15px 0 rgba(0, 0, 0, 0.1);
			overflow: ${({ hideOverflow }) => hideOverflow && 'hidden'};

			&:before {
				content: '';
				width: 0.75rem;
				height: 0.75rem;
				display: none;
				position: absolute;
				background: white;
				transform: rotateZ(45deg);
			}

			.core-tooltip-text {
				margin: 0;
				line-height: 0.9375rem;
				font-size: 0.75rem;
				// text-align: justify;

				.login-wrapper {
					margin-top: 0.625rem;
					display: grid;
					grid-row-gap: 1rem;

					.login-button {
						padding: 0.625rem;
						margin-bottom: 0.625rem;

						svg {
							width: 0.9375rem;
							height: 0.9375rem;
							margin-right: 0;
							fill: white;
						}

						span {
							margin-left: 0.4688rem;
						}

						&:last-child {
							margin-bottom: 0;
						}
					}
				}

				p {
					// text-align: justify;
					font-size: 0.875rem;
				}
			}
		}
	}

	&.core-tooltip-tl {
		.core-tooltip-container {
			top: 0;
			margin-top: 0.5rem;
		}

		.core-tooltip:before {
			top: -0.375rem;
			left: 2.0313rem;
		}
	}

	&.core-tooltip-tc {
		position: absolute;
		height: 0;
		left: 50%;
		transform: translateX(-50%);
		margin-top: 1.25rem;
		z-index: 99;

		.core-tooltip-container {
			position: static;
			width: 21.875rem;

			.core-tooltip {
				position: static;

				&:before {
					top: -0.375rem;
					right: 1.25rem;
				}
			}
		}
	}

	&.core-tooltip-tr {
		.core-tooltip-container {
			margin-top: 0.5rem;
		}

		.core-tooltip:before {
			top: -0.375rem;
			right: 2.0313rem;
		}
	}

	&.core-tooltip-bl {
		position: absolute;
		left: 0;

		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 0.5rem;
		}

		.core-tooltip:before {
			bottom: -0.375rem;
			left: 2.0313rem;
		}
	}

	&.core-tooltip-bc {
		position: absolute;

		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 1.5625rem;
			width: 21.875rem;
			left: 0;
		}

		.core-tooltip:before {
			bottom: -0.375rem;
			left: 50%;
		}
	}

	&.core-tooltip-br {
		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 1.5625rem;
		}

		.core-tooltip:before {
			bottom: -0.375rem;
			right: 2.0313rem;
		}
	}

	&.core-tooltip-l {
		.core-tooltip-container {
			margin-left: 0.5rem;
		}

		.core-tooltip:before {
			top: 50%;
			left: -0.375rem;
			margin-top: -0.375rem;
		}
	}

	&.core-tooltip-r {
		.core-tooltip-container {
			margin-right: 0.5rem;
		}

		.core-tooltip:before {
			top: 50%;
			right: -0.375rem;
			margin-top: -0.375rem;
		}
	}

	&.core-tooltip-hide {
		display: none !important;
	}

	.cashback-info-section {
		text-align: left;
		font-size: 0.75rem;
		font-weight: 300;

		.display-flex {
			display: flex;
			align-items: center;
			padding-right: 0.625rem;
		}

		svg {
			width: 0.75rem;
			height: 0.75rem;

			&.tooltip-svg {
				fill: ${colors.GREY_DS.G2};
				margin-left: 0.3125rem;
			}
		}

		#info-icon {
			margin-left: 1.25rem;
		}

		.info-item-wrapper {
			margin-bottom: -1.25rem;
			padding-bottom: 1.25rem;
			cursor: pointer;

			.info-item {
				display: flex;
				justify-content: center;
				align-items: center;
			}

			.tooltip-container {
				display: flex;
				align-items: center;
				justify-content: center;
			}

			.tooltip-icon {
				margin-left: 4px;
				height: 0.75rem;
			}
		}
	}
`;

const CoreToolTipText = styled.div`
	span,
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

type Props = {
	children?: any;
	position?: 'tl' | 'tr' | 'bl' | 'br' | 'l' | 'r' | 'tc' | 'bc';
	className?: string;
	show?: boolean;
	hideOverflow?: boolean;
	onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
};

const ToolTip = ({
	children,
	show,
	position,
	className,
	hideOverflow = false,
	onMouseEnter,
}: Props) => {
	const pos = position || 'bl';
	const hide = show ? '' : 'core-tooltip-hide';

	return (
		<ToolTipWrapper
			hideOverflow={hideOverflow}
			className={`${className || ''} ${hide} ${`core-tooltip-${pos}`}`}
			onMouseEnter={onMouseEnter}
		>
			<div className='core-tooltip-container'>
				<div className='core-tooltip'>
					<CoreToolTipText className='core-tooltip-text'>
						{children}
					</CoreToolTipText>
				</div>
			</div>
		</ToolTipWrapper>
	);
};

export default ToolTip;
