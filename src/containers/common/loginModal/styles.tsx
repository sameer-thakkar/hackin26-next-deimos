/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css, cva } from '@headout/pixie/css';

import { LOGIN_MODAL_FLOW_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const LoginModalWrapper = styled.div`
	.core-modal-container {
		background: rgba(0, 0, 0, 0.4);
		cursor: pointer;
		// This is to ensure that the modal is above the header
		z-index: 100002;

		.core-modal-content {
			min-width: auto;
			min-height: auto;
			padding: 1.5rem;
			border-radius: 0.5rem;
			cursor: initial;

			.login-modal {
				width: 25.5rem;
				display: grid;
				grid-template: 'title close' 'subtitle close' 'oauth-login oauth-login' 'divider divider' 'email-login email-login' / auto min-content;

				.login-modal-exit {
					grid-area: close;
					cursor: pointer;

					svg {
						height: 1rem;
						width: 1rem;
					}
				}

				.email-sent-svg {
					height: 2.5rem;
					width: 2.5rem;
					margin-bottom: 0.625rem;
				}

				.login-wrapper {
					grid-area: oauth-login;
					margin-top: 1.5rem;
					display: grid;
				}

				.fb-login-button,
				.google-login-button {
					height: 3rem;
				}

				.login-modal-divider {
					grid-area: divider;
					margin: 2rem 0;
					color: ${colors.GREY_DS.G3};
					display: flex;
					align-items: center;
					text-transform: uppercase;
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};

					&::before,
					&::after {
						content: '';
						flex-grow: 1;
						background: ${colors.GREY_DS.G6};
						height: 1px;
					}

					&::before {
						margin: 0.125rem 0.3125rem 0 0;
					}

					&::after {
						margin: 0.125rem 0 0 0.3125rem;
					}
				}

				.email-login-box-wrapper {
					grid-area: email-login;
				}
			}
		}
	}

	&.expanded-modal {
		.core-modal-content {
			width: 100%;
			bottom: 0;
			position: fixed;
			border-radius: 0.5rem 0.5rem 0 0;
			padding: 1rem 1rem 2rem 1rem;

			.login-modal {
				width: 100%;
				height: 100%;
				display: block;
				overflow-y: hidden;
				position: relative;

				.login-modal-exit {
					position: absolute;
					right: 0;
					top: 4px;
					cursor: pointer;
				}

				.email-login-box-wrapper {
					display: grid;
					grid-template-areas: 'title' 'subtitle' 'field' 'cta';
					grid-template-rows: repeat(4, min-content);
					height: 100%;
					padding: 0 0 1.25rem;

					h3 {
						grid-area: title;
					}

					.input-field-validated-wrapper {
						grid-area: field;

						input {
							padding: 0.625rem 0.3125rem;
						}
					}

					p {
						grid-area: subtitle;
						font-size: 0.75rem;
					}

					.send-email-button {
						grid-area: cta;
						height: fit-content;
						align-self: end;
						border: none;
						padding: 0.625rem 0;

						span {
							font-size: 0.875rem;
							font-weight: normal;
						}

						&:focus {
							outline: 0;
						}
					}
				}

				.email-sent-wrapper {
					margin-top: 6.25rem;
				}

				.continue-browsing {
					padding: 0.625rem;
					margin-top: 1.875rem;
					border: 1px solid ${colors.PURPS};
					border-radius: 2px;
					background: none;

					span {
						color: ${colors.PURPS};
						font-size: 0.875rem;
						line-height: 0.875rem;
						font-weight: bold;
					}
				}
			}
		}
	}
`;

export const titleStyles = cva({
	base: {
		textStyle: 'Semantics/Heading/Medium',
		paddingBottom: '0.75rem',
		'@media (max-width: 768px)': {
			textStyle: 'Semantics/Heading/Regular',
		},
	},
	variants: {
		flowType: {
			[LOGIN_MODAL_FLOW_TYPE.CAMPAIGN]: {
				paddingBottom: '0',
				marginTop: 'space.16',
				'@media (max-width: 768px)': {
					textStyle: 'Semantics/Heading/Medium',
				},
			},
		},
	},
});

export const subtitleStyles = css({
	textStyle: 'Semantics/UI Label/Medium',
	'@media (max-width: 768px)': {
		textStyle: 'Semantics/UI Label/Small',
		paddingTop: '0.75rem',
	},
});

export const highlightStyles = css({
	textStyle: 'Semantics/Heading/Medium',
	color: 'semantic.text.positive',
});
