import { useEffect, useRef } from 'react';
import styled from 'styled-components';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import DangerousHTML from './dangerousHTML';

const HtmlContentWrapper = styled.div`
	.content-html {
		margin-top: 0.8rem;
		width: 90%;
		color: ${colors.GREY['44']};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};

		h4,
		h3,
		h2 {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.06rem;
			color: ${colors.GREY['44']};
			font-size: 1.8rem;
			font-weight: 500;
			margin-bottom: 1.6rem;

			:first-child {
				margin-top: 1.6rem;
			}
		}

		p,
		li,
		a {
			font-size: 1.7rem;
		}

		li {
			line-height: 3.2rem;
			margin-bottom: 0.8rem;

			strong {
				display: inline;
			}
		}

		ul {
			list-style: unset;
			padding: 0 2rem;

			:not(:last-child) {
				margin-bottom: 1.6rem;
			}
		}

		p {
			line-height: 2.8rem;
			margin-bottom: 1rem;

			:last-child {
				margin-bottom: 0;
			}

			:first-child > strong {
				margin-top: 0.8rem;
			}

			strong {
				display: inline;
			}
		}

		strong {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.06rem;
			display: block;
			margin-top: 2.4rem;
			margin-bottom: 1rem;

			+ br {
				display: none;
			}
		}

		a {
			text-decoration: underline;
			color: ${colors.CANDY_1};
		}

		div {
			max-width: 88rem;
			align-self: stretch;
		}

		iframe {
			max-width: 100%;
		}
	}

	@media (max-width: 768px) {
		.content-html {
			width: 100%;

			ul {
				padding: 0 1.8rem;
			}

			p,
			li,
			a {
				font-size: 1.5rem;
				line-height: 2.2rem;
			}

			li {
				line-height: 2.4rem;
			}

			p {
				margin-bottom: 1.2rem;
			}

			h4,
			h3,
			h2,
			strong {
				font-size: 1.5rem;
				margin-bottom: 0.8rem;
				font-weight: 500;
			}

			div {
				flex-wrap: wrap;
				border-right: none !important;
				max-width: calc(100vw - 4.8rem);
			}
		}
	}
`;

export const HtmlContent = ({
	// @ts-expect-error TS(7031): Binding element 'disableTranslate' implicitly has ... Remove this comment to see the full error message
	disableTranslate,
	// @ts-expect-error TS(7031): Binding element 'htmlContent' implicitly has an 'a... Remove this comment to see the full error message
	htmlContent,
	removeFirstHeading = true,
}) => {
	const contentWrapperRef = useRef(null);
	const className = disableTranslate ? 'notranslate' : 'translate';
	const whiteSpaceStrippedContent = htmlContent?.replace(/[\s]+/g, ' ') ?? '';
	const finalHtml = removeFirstHeading
		? whiteSpaceStrippedContent.replace(/<h[1-6]>([^<]*)<\/h[1-6]>/, '')
		: whiteSpaceStrippedContent;

	useEffect(() => {
		if (!contentWrapperRef?.current) return;
		(contentWrapperRef.current as any)
			.querySelectorAll('.content-html a')
			.forEach((el: any) => el.setAttribute('target', '_blank'));
	}, []);

	return (
		<HtmlContentWrapper ref={contentWrapperRef}>
			<DangerousHTML
				html={finalHtml}
				className={`content-html ${className}`}
			/>
		</HtmlContentWrapper>
	);
};
