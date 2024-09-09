import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import Image from '@headout/aer/src/atoms/Image';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { strings } from '@headout/aqua';
import { COLORS } from '@headout/fresh-aer';

import { getImgixUrl } from 'Utils/imageUtils';

import TYPE_LABELS from 'Static/typography/labels';

export const DeleteStateWrapper = styled.div`
	width: 100%;
	height: 100%;
	display: flex;
	top: 0;
	left: 100%;
	position: absolute;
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
		color: ${COLORS.GRAY.G2};
	}
	.content {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
		color: ${COLORS.GRAY.G2};
	}
`;

const CtaWrapper = styled.div`
	border-top: 1px dashed ${COLORS.GRAY.G6};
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
	removeSubContent,
}: {
	imgUrl: string;
	onKeepClick: () => void;
	onRemoveClick: () => void;
	removeSubContent: string;
}) => {
	const imgixImgUrl = getImgixUrl({
		url: imgUrl,
		height: 120,
		quality: 25,
	});
	return (
		<DeleteStateWrapper>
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
				<div className='heading'>
					{strings.RECOMMENDATIONS_PAGE.REMOVE_EXPERIENCE}
				</div>
				<div className='content'>{removeSubContent}</div>
			</ContentWrapper>
			<CtaWrapper>
				<Button
					text={strings.BROADWAY_SELECT.RELEASE_SEATS_DENY_CTA_TEXT}
					color='purps'
					size='small'
					variant='primary'
					onClick={onKeepClick}
				/>
				<Button
					text={strings.REMOVE}
					color='slate'
					size='small'
					variant='secondary'
					onClick={onRemoveClick}
				/>
			</CtaWrapper>
		</DeleteStateWrapper>
	);
};
