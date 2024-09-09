import React from 'react';
import ReactMarkdown from 'react-markdown';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const Markdown = ({ source }: any) => {
	return (
		<div
			css={`
				a {
					font-size: 16px !important;
					line-height: 26px !important;
					color: #8000ff;
					@media (max-width: 768px) {
						font-size: unset !important;
						line-height: unset !important;
					}
				}
				strong {
					display: block;
				}
				p {
					margin-bottom: 8px;
				}
				p > strong {
					display: inline;
				}
				li > p > strong:first-child {
					display: block;
				}
				ul {
					list-style: unset;
					margin-left: 20px;
					li {
						font-size: 16px !important;
						line-height: 26px !important;
						margin-bottom: 24px;
					}
				}
			`}
		>
			<ReactMarkdown>{source}</ReactMarkdown>
		</div>
	);
};

export const ContentWrapper = styled.div`
	max-width: 1200px;
	margin: 72px auto 0 auto;
	z-index: 10;
	position: relative;
	p {
		font-family: Avenir;
		font-size: 16px !important;
		line-height: 26px !important;
		margin-bottom: 32px;
	}
	section {
		margin-bottom: 64px;
	}
	.react-select__dropdown-indicator {
		img {
			height: 17px;
		}
	}
	@media (max-height: 550px) {
		iframe {
			max-height: 400px;
		}
	}
	@media (max-width: 768px) {
		margin: 32px auto 0 auto;
		padding: 0 16px;
		p {
			font-size: 14px !important;
			line-height: 20px !important;
			margin-bottom: 24px;
		}
		section {
			margin-bottom: 48px;
		}
	}
`;

export const H2 = styled.h2`
	font-family: Graphik;
	font-weight: 500;
	font-size: 32px;
	line-height: 35px;
	letter-spacing: -0.0016rem;
	margin-bottom: 24px;
	@media (max-width: 768px) {
		font-size: 24px;
		line-height: 30px;
		margin-bottom: 16px;
	}
`;

export const H3 = styled.h3`
	font-family: Graphik;
	font-weight: 500;
	font-size: 24px;
	line-height: 26px;
	margin-bottom: 24px;
	@media (max-width: 768px) {
		font-size: 16px;
		line-height: 24px;
		margin-bottom: 8px;
	}
`;

export const FilterWrapper = styled.div`
	display: grid;
	grid-template-columns: repeat(3, minmax(auto, 400px));
	grid-gap: 20px;
	margin-bottom: 48px;
	@media (max-width: 768px) {
		grid-template-columns: auto;
		margin-bottom: 24px;
	}
`;
