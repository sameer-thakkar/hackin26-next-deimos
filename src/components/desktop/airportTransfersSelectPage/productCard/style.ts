/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

export const StyledProductCardContainer = styled.section`
	display: flex;
	flex-direction: column;

	border-radius: 16px;
	box-shadow: 0px 1px 6px 1px #1111111a, 0px 1px 4px 0px #1111110d;

	padding: 0.75rem;

	min-height: 15rem;

	cursor: pointer;
	transition: ease-in-out 300ms;

	@media (min-width: 768px) {
		:hover {
			transform: translateY(-10px);
			:active {
				transform: scale(0.98);
			}
		}
	}
	@media (max-width: 768px) {
		:active {
			transform: scale(0.98);
		}
	}
`;

export const StyledImageContainer = styled.div`
	position: relative;

	width: 100%;
	height: 230px;
	padding-top: 62.5%;
	img {
		border-radius: 12px;
		z-index: -1;
		mix-blend-mode: multiply;
		border-radius: 12px;
	}
	border-radius: 12px;
	background: linear-gradient(
		180deg,
		rgba(0, 0, 0, 0) 50%,
		rgba(0, 0, 0, 0.08) 100%
	);

	z-index: 0;
	margin-bottom: 0.75rem;

	@media (max-width: 600px) {
		height: 200px;
	}
`;

export const IncludesFees = styled.div`
	height: 48px;
	padding: 6px 10px 6px 42px;
	gap: 0px;
	border-radius: 0px 8px 8px 0px;
	/* border-width: 1px;
	border-style: solid;
	border-image-source: linear-gradient(90deg, #ffffff 0%, #e5e5e5 100%);
	border-image-slice: 1; */
	background: linear-gradient(
		90deg,
		rgba(255, 255, 255, 0.4) 0%,
		rgba(243, 243, 243, 0.4) 100%
	);

	display: flex;
	flex-direction: column;
	justify-content: end;
	align-items: flex-end;
	border: 1px solid #e5e5e5;
	border-width: 1px 1px 1px 0px;

	position: relative;

	::after,
	::before {
		content: '';
		position: absolute;
		top: -1px;
		right: 0;
		bottom: 0;
		left: 0;
		height: 1px;
		background: linear-gradient(to right, white 0%, transparent);
	}

	::before {
		top: auto;
		bottom: -1px;
	}
`;

export const PriceWrapper = styled.div`
	display: flex;
	align-items: center;
	gap: 0.5rem;

	margin-bottom: 0.5rem;
`;

export const descriptorRowStyles = css({
	display: 'flex',
	flexDirection: 'row',
	gap: 'space.6',
	alignItems: 'center',

	'@media (max-width: 768px)': {
		gap: 'space.4',
	},
});

export const descriptorIconStyles = css({
	marginTop: '1px',
	width: '16px',

	'@media (max-width: 768px)': {
		width: '14px',
	},
});
