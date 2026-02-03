/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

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

				.email-sent-wrapper {
					grid-column: 1 / -1;
					display: flex;
					flex-direction: column;
					align-items: center;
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
			border-radius: 1rem 1rem 0 0;
			padding: 1rem 1rem 2rem 1rem;

			.login-modal {
				width: 100%;
				height: 100%;
				display: flex;
				flex-direction: column;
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
					margin-top: 2rem;
					display: flex;
					flex-direction: column;
					align-items: center;
					height: calc(100% - 4rem);
					justify-content: flex-start;
				}

				.continue-browsing {
					width: 100%;
					height: 48px;
					padding: 12px 16px;
					margin-top: 1.5rem;
					border: none;
					border-radius: 1rem;
					background: ${colors.GREY[22]};
					cursor: pointer;

					span {
						color: ${colors.WHITE};
						font-size: space.16;
						line-height: space.24;
						font-weight: 600;
					}

					&:active {
						opacity: 0.8;
					}
				}
			}
		}
	}
`;

export const titleStyles = css({
	textStyle: 'heading.medium',
	paddingBottom: 'space.12',
	'@media (max-width: 768px)': {
		textStyle: 'heading.regular',
	},
});

export const subtitleStyles = css({
	textStyle: 'ui.label.medium',
	'@media (max-width: 768px)': {
		textStyle: 'ui.label.small',
		paddingTop: 'space.12',
	},
});
