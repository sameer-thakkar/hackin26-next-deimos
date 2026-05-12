/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Text } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';
import { css } from '@headout/pixie/css';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { EMPTY_STATE_IMAGS } from 'Constants/constants';

import colors from 'Static/typography/colors';

const StyledContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
	margin-bottom: 2rem;
	margin-top: 1rem;
	color: ${colors.GREY_DS.G2};

	@media (max-width: 768px) {
		margin: 0 1.5rem;
		height: 70%;

		div {
			height: auto;
		}
	}
`;

const NoSearchResults = () => {
	const intl = useIntlAdapter();
	return (
		<StyledContainer>
			<Image
				url={EMPTY_STATE_IMAGS.NO_SEARCH_RESULTS}
				alt=''
				width={220}
				height={130}
				style={{ alignSelf: 'center' }}
				className={css({
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				})}
			/>
			<Text
				as='p'
				textStyle='heading.small'
				marginTop='space.16'
				align='center'
			>
				{intl.t('SEARCH_LIST_PAGE.NO_RESULT_TITLE')}
			</Text>
			<Text textStyle='para.small' marginTop='space.2' align='center'>
				{intl.t('SEARCH_LIST_PAGE.NO_RESULT_SUBTITLE')}
			</Text>
		</StyledContainer>
	);
};

export default NoSearchResults;
