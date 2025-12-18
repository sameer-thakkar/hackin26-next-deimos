/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { token } from '@headout/pixie/tokens';

import type { TStyledComponentsPropTypes } from 'Components/common/blogCard/interface';
import { BlogCardVariant } from 'Components/common/blogCard/interface';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledBlogCard = styled.div<TStyledComponentsPropTypes>`
	flex-shrink: 0;
	cursor: pointer;
	display: flex;
	gap: 0.75rem;
	margin-bottom: 1.25rem;
	border-bottom: 1px ${colors.GREY.F0} solid;
	padding-bottom: 0.75rem;
	transition: all 0.3s cubic-bezier(0.7, 0, 0.3, 1);

	&:last-child {
		border: none;
		padding: 0;
	}

	&:active {
		transform: scale(0.95);
	}

	@media only screen and (min-width: 768px), print {
		position: relative;
		flex-direction: column;
		align-items: unset;
		top: 0;
		margin: 0 ${token('spacing.space.12')} 0 ${token('spacing.space.12')};
		gap: 0;
		width: 17.625rem;
		border: none;
		padding: 0;

		&:hover {
			top: -0.1875rem;
		}
	}

	${({ variant }) =>
		variant === BlogCardVariant.SMALL &&
		css`
			@media only screen and (min-width: 768px), print {
				flex-direction: row;
				gap: 1.5rem;
				width: 36.75rem;
				margin: 2.3125rem 1.5rem 0 0;

				&:last-child {
					margin-right: 0;
				}
			}
		`}
`;

export const BlogImage = styled.div<TStyledComponentsPropTypes>`
	overflow: hidden;
	border-radius: 0.5rem;
	width: 8.8125rem;
	height: 5.5rem;
	flex-shrink: 0;

	img {
		height: 100%;
		width: 100%;
		object-fit: cover;
	}

	@media only screen and (min-width: 768px), print {
		border-radius: 0.75rem;
		width: 17.625rem;
		height: 17.75rem;
		margin-bottom: 0.75rem;
	}

	${({ variant }) =>
		variant === BlogCardVariant.SMALL &&
		css`
			@media only screen and (min-width: 768px), print {
				width: 11.25rem;
				height: 7rem;
				border-radius: 0.25rem;
			}
		`}
`;

export const BlogContentWrapper = styled.a`
	display: flex;
	flex-direction: column;
	overflow: hidden;
`;

export const BlogDescription = styled.p<TStyledComponentsPropTypes>`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};

	&:not(.block):not(sup) {
		font-size: 0.75rem;
	}

	color: ${colors.GREY['66']};
	display: -webkit-box;
	-webkit-line-clamp: 3;
	-webkit-box-orient: vertical;
	overflow: hidden;
	text-overflow: ellipsis;

	@media only screen and (min-width: 768px), print {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		&:not(.block):not(sup) {
			font-size: 0.875rem;
		}

		${({ variant }) =>
			variant === BlogCardVariant.SMALL &&
			css`
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
				-webkit-line-clamp: 2;
			`}
	}
`;

export const BlogName = styled.h2<TStyledComponentsPropTypes>`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	color: ${colors.GREY['44']};
	margin-bottom: 0.25rem;

	@media only screen and (min-width: 768px), print {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		margin-bottom: 0.5rem;
	}
`;
