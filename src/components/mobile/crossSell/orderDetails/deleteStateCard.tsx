import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import Image from '@headout/aer/src/atoms/Image';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getImgixUrl } from 'Utils/imageUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DeleteStateWrapper = styled.div<{ $isChildExperience: boolean }>`
	width: 100%;
	height: 100%;
	display: flex;
	top: 0;
	border-radius: 12px;
	left: 100%;
	position: absolute;
	border: ${({ $isChildExperience }) =>
		$isChildExperience ? `1px solid ${colors.GREY_DS.G6}` : 'none'};
	padding: 0.75rem;
	display: flex;
	flex-direction: column;
	gap: 8px;
`;

const ImageContainer = styled.div`
	width: 4rem;
`;

const ContentWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2px;
	margin-bottom: auto;
	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		color: ${colors.GREY_DS.G2};
	}
	.content {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
		color: ${colors.GREY_DS.G2};
	}
`;

const CtaWrapper = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G6};
	display: flex;
	gap: 0.75rem;
	padding-top: 13px;
	button {
		flex: 1;
		flex-shrink: 0;
		height: 2.25rem;
		border-radius: 0.5rem;
		font-weight: 500;
	}
`;

export const DeleteConfirmationState = ({
	imgUrl,
	onKeepClick,
	onRemoveClick,
	removeTitle,
	removeSubContent,
	isChildExperience,
}: {
	imgUrl: string;
	onKeepClick: () => void;
	onRemoveClick: () => void;
	removeTitle: string;
	removeSubContent: string;
	isChildExperience: boolean;
}) => {
	const intl = useIntlAdapter();
	const imgixImgUrl = getImgixUrl({
		url: imgUrl,
		height: 120,
		quality: 25,
	});

	return (
		<DeleteStateWrapper $isChildExperience={isChildExperience}>
			<ImageContainer>
				<Image
					src={imgixImgUrl}
					style={{
						maxHeight: 40,
						aspectRatio: '16 / 10',
						borderRadius: '4px',
					}}
					fit='cover'
					alt='Tour cover Image'
				/>
			</ImageContainer>
			<ContentWrapper>
				<div className='heading'>{removeTitle}</div>
				<div className='content'>{removeSubContent}</div>
			</ContentWrapper>
			<CtaWrapper>
				<Button
					text={intl.t('BROADWAY_SELECT.RELEASE_SEATS_DENY_CTA_TEXT')}
					color='purps'
					size='small'
					variant='primary'
					onClick={onKeepClick}
				/>
				<Button
					text={intl.t('REMOVE')}
					color='slate'
					size='small'
					variant='secondary'
					onClick={onRemoveClick}
				/>
			</CtaWrapper>
		</DeleteStateWrapper>
	);
};
