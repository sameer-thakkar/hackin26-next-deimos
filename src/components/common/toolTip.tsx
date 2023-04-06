import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ToolTipWrapper = styled.div`
	position: relative;
	height: 0;

	.core-tooltip-container {
		position: absolute;
		width: 330px;
		background-color: white;

		.core-tooltip:before {
			bottom: -0.6em;
			left: 56% !important;
		}

		.core-tooltip {
			position: relative;
			padding: 1.5em 2em;
			box-shadow: 0 2px 15px 0 rgba(0, 0, 0, 0.1);

			&:before {
				content: '';
				width: 1.2em;
				height: 1.2em;
				display: none;
				position: absolute;
				background: white;
				transform: rotateZ(45deg);
			}

			.core-tooltip-text {
				margin: 0;
				line-height: 1.5em;
				font-size: 1.2em;
				// text-align: justify;

				.login-wrapper {
					margin-top: 1em;
					display: grid;
					grid-row-gap: 1.6rem;

					.login-button {
						padding: 1rem;
						margin-bottom: 1em;

						svg {
							width: 1.5em;
							height: 1.5em;
							margin-right: 0;
							fill: white;
						}

						span {
							margin-left: 0.75em;
						}

						&:last-child {
							margin-bottom: 0;
						}
					}
				}

				p {
					// text-align: justify;
					font-size: 1.4rem;
				}
			}
		}
	}

	&.core-tooltip-tl {
		.core-tooltip-container {
			top: 0;
			margin-top: 0.8em;
		}

		.core-tooltip:before {
			top: -0.6em;
			left: 3.25em;
		}
	}

	&.core-tooltip-tc {
		position: absolute;
		height: 0;
		left: 50%;
		transform: translateX(-50%);
		margin-top: 2em;
		z-index: 99;

		.core-tooltip-container {
			position: static;
			width: 35em;

			.core-tooltip {
				position: static;

				&:before {
					top: -0.6em;
					right: 2em;
				}
			}
		}
	}

	&.core-tooltip-tr {
		.core-tooltip-container {
			margin-top: 0.8em;
		}

		.core-tooltip:before {
			top: -0.6em;
			right: 3.25em;
		}
	}

	&.core-tooltip-bl {
		position: absolute;
		left: 0;

		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 0.8em;
		}

		.core-tooltip:before {
			bottom: -0.6em;
			left: 3.25em;
		}
	}

	&.core-tooltip-bc {
		position: absolute;

		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 2.5em;
			width: 35em;
			left: 0;
		}

		.core-tooltip:before {
			bottom: -0.6em;
			left: 50%;
		}
	}

	&.core-tooltip-br {
		.core-tooltip-container {
			bottom: 0;
			margin-bottom: 2.5em;
		}

		.core-tooltip:before {
			bottom: -0.6em;
			right: 3.25em;
		}
	}

	&.core-tooltip-l {
		.core-tooltip-container {
			margin-left: 0.8em;
		}

		.core-tooltip:before {
			top: 50%;
			left: -0.6em;
			margin-top: -0.6em;
		}
	}

	&.core-tooltip-r {
		.core-tooltip-container {
			margin-right: 0.8em;
		}

		.core-tooltip:before {
			top: 50%;
			right: -0.6em;
			margin-top: -0.6em;
		}
	}

	&.core-tooltip-hide {
		display: none !important;
	}

	.cashback-info-section {
		text-align: left;
		font-size: 1.2rem;
		font-weight: 300;

		.display-flex {
			display: flex;
			align-items: center;
			padding-right: 1em;
		}

		svg {
			width: 1.2em;
			height: 1.2em;

			&.tooltip-svg {
				fill: ${colors.GREY_DS.G2};
				margin-left: 0.5em;
			}
		}

		#info-icon {
			margin-left: 2em;
		}

		.info-item-wrapper {
			margin-bottom: -2em;
			padding-bottom: 2em;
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
				height: 1.2em;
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
};

// @ts-expect-error TS(2339): Property 'onMouseEnter' does not exist on type 'Pr... Remove this comment to see the full error message
const ToolTip = ({ children, show, position, className, onMouseEnter }: Props) => {
	const pos = position || 'bl';
	const hide = show ? '' : 'core-tooltip-hide';

	return (
		<ToolTipWrapper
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
