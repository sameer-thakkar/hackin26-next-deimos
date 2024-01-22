import styled, { css } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import type { TStyledComponentsPropTypes } from 'Components/common/blogCard/interface';
import { BlogCardVariant } from 'Components/common/blogCard/interface';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledBlogCard = styled.div<TStyledComponentsPropTypes>`
	flex-shrink: 0;
	cursor: pointer;
	display: flex;
	gap: 1.2rem;
	margin-bottom: 2rem;
	border-bottom: 1px ${colors.GREY.F0} solid;
	padding-bottom: 1.2rem;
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
		margin: 1.2rem 1.2rem 0 1.2rem;
		gap: 0;
		width: 28.2rem;
		border: none;
		padding: 0;

		&:hover {
			top: -0.3rem;
		}
	}

	${({ variant }) =>
		variant === BlogCardVariant.SMALL &&
		css`
			@media only screen and (min-width: 768px), print {
				flex-direction: row;
				gap: 2.4rem;
				width: 58.8rem;
				margin: 3.7rem 2.4rem 0 0;

				&:last-child {
					margin-right: 0;
				}
			}
		`}
`;

export const BlogImage = styled.div<TStyledComponentsPropTypes>`
	overflow: hidden;
	border-radius: 0.8rem;
	width: 14.1rem;
	height: 8.8rem;
	flex-shrink: 0;

	img {
		height: 100%;
		width: 100%;
		object-fit: cover;
	}

	@media only screen and (min-width: 768px), print {
		border-radius: 1.2rem;
		width: 28.2rem;
		height: 28.4rem;
		margin-bottom: 1.2rem;
	}

	${({ variant }) =>
		variant === BlogCardVariant.SMALL &&
		css`
			@media only screen and (min-width: 768px), print {
				width: 18rem;
				height: 11.2rem;
				border-radius: 0.4rem;
			}
		`}
`;

export const BlogContentWrapper = styled.a`
	display: flex;
	flex-direction: column;
`;

export const BlogDescription = styled.p<TStyledComponentsPropTypes>`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};

	&:not(.block):not(sup) {
		font-size: 1.2rem;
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
			font-size: 1.4rem;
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
	margin-bottom: 0.4rem;

	@media only screen and (min-width: 768px), print {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		margin-bottom: 0.8rem;
	}

	${({ variant }) =>
		variant === BlogCardVariant.SMALL &&
		css`
			@media only screen and (min-width: 768px), print {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			}
		`}
`;
