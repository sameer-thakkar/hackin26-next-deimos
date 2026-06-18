import { useEffect, useRef } from 'react';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DINO_LOTTIE_URL } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const GoHomeButton = styled.button`
	width: 87.5%;
	padding: 0.75rem;
	border-radius: 8px;
	background: ${colors.PURPS};
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};

	@media (min-width: 768px) {
		width: 18.75rem;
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
	gap: 0.625rem;
	text-align: center;
	padding-bottom: 1.25rem;

	@media (min-width: 768px) {
		text-align: left;
		width: 50rem;
		margin: 1.25rem auto 0;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		margin-top: 4rem;
		gap: 1.5rem;
	}
`;

const NotFoundHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	margin-bottom: 0.5rem;

	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
		margin-bottom: 0.75rem;
	}
`;

const NotFoundText = styled.p`
	width: 100%;
	padding: 0 1.5rem;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	margin-bottom: 1.5rem;
	line-height: 1.25rem !important;

	@media (min-width: 768px) {
		width: initial;
		padding: initial;
		line-height: initial;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)}
		font-size: 1.0625rem !important;
		margin-bottom: 1.25rem;
	}
`;

const LottieContainer = styled.div`
	width: 18.75rem;
	height: 18.75rem;
`;

const SearchPageWrapper = styled.div<{ $isMobile: boolean }>`
	${({ $isMobile }) =>
		$isMobile && getRemValuesForStyling({ 'margin-top': 16 })}
`;

const isDesktop = PlatformUtils.isDesktop();

const NoSearchResultFound = ({
	helmetFunctions,
	title,
	subtext,
	ctaTitle,
}: any) => {
	const intl = useIntlAdapter();
	const lottieContainerRef = useRef(null);

	useEffect(() => {
		if (!lottieContainerRef.current) return;

		let animation: { destroy: () => void } | undefined;
		let isMounted = true;
		import(/* webpackChunkName: "lottie-web" */ 'lottie-web').then(
			lottieWebInstance => {
				if (!isMounted || !lottieContainerRef.current) return;
				animation = lottieWebInstance.default.loadAnimation({
					autoplay: true,
					loop: true,
					path: DINO_LOTTIE_URL,
					container: lottieContainerRef.current,
				});
			},
		);

		return () => {
			isMounted = false;
			animation?.destroy();
		};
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
							{title ??
								intl.t('SEARCH_LIST_PAGE.NO_RESULT_FOUND')}
						</NotFoundHeading>
						<NotFoundText>
							{subtext ??
								intl.t('SEARCH_LIST_PAGE.NO_RESULT_SUBTEXT')}
						</NotFoundText>
						<Link prefetch={false} href={'/'}>
							<GoHomeButton>
								{ctaTitle ?? intl.t('SEARCH_LIST_PAGE.GO_HOME')}
							</GoHomeButton>
						</Link>
					</div>
				</SearchListContainer>
			</div>
		</SearchPageWrapper>
	);
};

export default NoSearchResultFound;
