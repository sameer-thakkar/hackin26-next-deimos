import { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { DINO_LOTTIE_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
	margin-bottom: 0.5rem;
	color: ${colors.GREY_DS.G2};

	.dino-lottie {
		width: 12.5rem;
		height: 12.5rem;
	}

	.no-results-heading {
		margin: 0.5rem 0 0.25rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	.no-results-subtext {
		color: ${colors.GREY_DS.G4};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	}

	@media (max-width: 768px) {
		margin: 1.5rem 1.5rem 0;

		.dino-lottie {
			width: 18.75rem;
			height: 18.75rem;
		}

		.no-results-heading {
			margin: 0.75rem 0 0.5rem;
		}

		.no-results-subtext {
			text-align: center;
		}
	}
`;

const NoSearchResults = () => {
	const lottieContainerRef = useRef(null);

	useEffect(() => {
		if (!lottieContainerRef.current) return;

		import('lottie-web').then(lottieWebInstance => {
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				path: DINO_LOTTIE_URL,
				container: lottieContainerRef.current!,
			});
		});
	}, []);

	return (
		<StyledContainer>
			<LP className='no-results-heading'>
				{strings.SEARCH_LIST_PAGE.NO_RESULT_FOUND}
			</LP>
			<LSpan className='no-results-subtext'>
				{strings.SEARCH_LIST_PAGE.NO_RESULT_SUBTEXT}
			</LSpan>
			<div className='dino-lottie' ref={lottieContainerRef} />
		</StyledContainer>
	);
};

export default NoSearchResults;
