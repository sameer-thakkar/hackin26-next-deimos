import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { BondSvgSvg, SadSvgSvg } from 'Assets/svg/product';

import PlatformUtils from 'Utils/platformUtils';
import { openZendeskChatWidget } from 'Utils/zenchatUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

import LSpan from './localizedTags/localizedSpan';

const Wrapper = styled.div`
	display: flex;
	align-items: center;
	margin-top: 2.75rem;
	padding-bottom: 1.75rem;
	border-bottom: 1px solid ${colors.GREY.E2};

	@media (max-width: 768px) {
		justify-content: space-between;
		border-bottom: 1px solid ${colors.GREY.E2};
	}
`;

const Title = styled.div`
	font-family: ${fonts.HALYARD.DISPLAY};
	color: ${colors.GREY['44']};
	letter-spacing: 0.0375rem;
	margin-right: 1.25rem;
	display: flex;
	align-items: center;

	svg {
		width: 1.875rem;
		height: 1.875rem;
		margin-right: 0.625rem;
	}
	@media (max-width: 768px) {
		margin-right: 0.625rem;
	}
`;

const HeaderChatButton = styled.a`
	border-radius: 0.25rem;
	background-color: ${colors.GREY.G7};

	text-decoration: none;
	padding: 0.5rem 0.75rem;
	margin-top: 9px;
	display: block;
	width: fit-content;
	text-align: center;

	span {
		text-transform: uppercase;
		margin: auto;
		font-size: 0.875rem;
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		vertical-align: middle;
		text-align: center;

		color: ${colors.GREY['44']};
	}
`;

const chatButtonStyles = css.raw({
	width: 'fit-content',
	marginTop: 'space.10',
});

const buttonsContainerStyles = css({
	display: 'flex',
	gap: 'space.12',
});

const MissingAnyInfo = ({ onMissingInfoClick }: any) => {
	const [yesClick, setYesClick] = React.useState(false);
	const [noClick, setNoClick] = React.useState(false);

	const onYesClick = () => {
		if (PlatformUtils.isDesktop()) {
			openChatLink();
		}
		setYesClick(true);
		onMissingInfoClick?.(true);
	};

	const openChatLink = () => {
		openZendeskChatWidget();
	};

	const onNoClick = () => {
		setNoClick(true);
		onMissingInfoClick?.(false);
	};

	if (noClick) {
		return (
			<Wrapper>
				<Title className=' green'>
					<BondSvgSvg />
					<span>{strings.PPMI_THANKS}</span>
				</Title>
			</Wrapper>
		);
	} else if (yesClick) {
		const chatHtml = (
			<Button
				as={'anchor'}
				size={'small'}
				btnType={'black'}
				variant={'tertiary'}
				primaryText={strings.PPMI_CHAT.toUpperCase()}
				onClick={openChatLink}
				overrideStyles={{ root: chatButtonStyles }}
				data-qa-marker={'chat-button'}
				data-qa-id={'chat-button'}
			/>
		);
		return (
			<Wrapper>
				<Title>
					<SadSvgSvg />
					<span>
						{strings.PPMO_LET_US_KNOW}
						{PlatformUtils.isDesktop()
							? ` ${strings.PPMI_CHAT}.`
							: chatHtml}
					</span>
				</Title>
			</Wrapper>
		);
	}

	return (
		<Wrapper>
			<Title>
				<LSpan>{strings.PPMI_MISSING_ANY_INFO}</LSpan>
			</Title>
			<div className={buttonsContainerStyles}>
				<Button
					as={'button'}
					size={'small'}
					btnType={'black'}
					variant={'tertiary'}
					primaryText={strings.YES}
					onClick={onYesClick}
					data-qa-marker={'missing-info-yes-button'}
					data-qa-id={'missing-info-yes-button'}
				/>
				<Button
					as={'button'}
					size={'small'}
					btnType={'black'}
					variant={'tertiary'}
					primaryText={strings.NO}
					onClick={onNoClick}
					data-qa-marker={'missing-info-no-button'}
					data-qa-id={'missing-info-no-button'}
				/>
			</div>
		</Wrapper>
	);
};

export default MissingAnyInfo;
