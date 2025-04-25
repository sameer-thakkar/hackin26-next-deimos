// eslint-disable-next-line no-restricted-imports
import styled, { css } from 'styled-components';

import { css as pixieCss } from '@headout/pixie/css';

import colors from 'Static/typography/colors';

export const Wrapper = styled.div<{ $isPopup?: boolean }>`
	width: ${({ $isPopup }) => ($isPopup ? '792px' : '100%')};
`;

export const Ratings = styled.div<{ $hideBottomBorder?: boolean }>`
	padding: 1.25rem 0;
	display: flex;
	justify-content: space-between;
	${({ $hideBottomBorder }) =>
		!$hideBottomBorder &&
		css`
			border-bottom: 1px dashed ${colors.GREY.E2};
		`};
`;

export const RatingsGraph = styled.div`
	font-weight: 400;
	padding-left: 2.5rem;
	flex: 1 1 auto;
	max-width: 28.375rem;
`;

export const ReviewElementsWrapper = styled.div`
	width: 100%;
`;

export const buttonWrapper = pixieCss({
	marginTop: 'space.40',
	width: 'fit-content',
	'& a': {
		color: 'semantic.text.grey.1 !important',
	},
});

export const divider = pixieCss({
	borderBottom: '1px dashed token(colors.core.grey.300)',
	marginTop: 'space.24',
});

export const reviewsHeading = pixieCss({
	marginTop: 'space.32',
});
