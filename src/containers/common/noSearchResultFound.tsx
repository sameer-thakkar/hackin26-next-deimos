import { useEffect, useRef } from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import { DINO_LOTTIE_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const GoHomeButton = styled.button`
	width: 87.5%;
	padding: 1.2rem;
	border-radius: 8px;
	background: ${colors.PURPS};
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};

	@media (min-width: 768px) {
		width: 30rem;
		margin: initial;
		transition: box-shadow 0.3s ease-in-out 0s;
		&:hover {
			box-shadow: rgb(128 0 255 / 30%) 0px 8px 15px;
		}
	}
`;

const SearchListContainer = styled.div`
	margin: 0 auto;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 1rem;
	text-align: center;
	padding-bottom: 2rem;

	@media (min-width: 768px) {
		text-align: left;
		width: 80rem;
		margin: 2rem auto 0;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		margin-top: 6.4rem;
		gap: 2.4rem;
	}
`;

const NotFoundHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	margin-bottom: 0.8rem;

	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
		margin-bottom: 1.2rem;
	}
`;

const NotFoundText = styled.p`
	width: 100%;
	padding: 0 2.4rem;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	margin-bottom: 2.4rem;
	line-height: 2rem !important;

	@media (min-width: 768px) {
		width: initial;
		padding: initial;
		line-height: initial;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)}
		font-size: 1.7rem !important;
		margin-bottom: 2rem;
	}
`;

const LottieContainer = styled.div`
	width: 30rem;
	height: 30rem;
`;

const SearchPageWrapper = styled.div<{ $isMobile: boolean }>`
	${({ $isMobile }) =>
		$isMobile && getRemValuesForStyling({ 'margin-top': 16 })}
`;

const isDesktop = PlatformUtils.isDesktop();

const NoSearchResultFound = ({ helmetFunctions }: any) => {
	const lottieContainerRef = useRef(null);

	useEffect(() => {
		import('lottie-web').then(lottieWebInstance => {
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				path: DINO_LOTTIE_URL,
				// @ts-expect-error TS(2322): Type 'null' is not assignable to type 'Element'.
				container: lottieContainerRef.current,
			});
		});
	}, []);

	return (
		<SearchPageWrapper
			$isMobile={!isDesktop}
			className='search-page-wrapper'
		>
			<HelmetUtilities {...helmetFunctions} />
			<div className='no-results-found'>
				<SearchListContainer>
					<LottieContainer ref={lottieContainerRef} />
					<div>
						<NotFoundHeading>
							{strings.SEARCH_LIST_PAGE.NO_RESULT_FOUND}
						</NotFoundHeading>
						<NotFoundText>
							{strings.SEARCH_LIST_PAGE.NO_RESULT_SUBTEXT}
						</NotFoundText>
						<Link prefetch={true} href={'/'}>
							<a>
								<GoHomeButton>
									{strings.SEARCH_LIST_PAGE.GO_HOME}
								</GoHomeButton>
							</a>
						</Link>
					</div>
				</SearchListContainer>
			</div>
		</SearchPageWrapper>
	);
};

export default NoSearchResultFound;
