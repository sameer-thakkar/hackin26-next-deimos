import React from 'react';
import { FacebookShareButton, TwitterShareButton } from 'react-share';

import { CLOSE, CODE, FACEBOOK, SHARE, TWITTER } from 'Assets/commonSvgs';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';

import {
	Button,
	CopiedText,
	CopyText,
	Embed,
	EmbedDescription,
	EmbedTitle,
	Share,
	TextArea,
	TextAreaWrapper,
	Wrapper,
} from './elements';

const ShareBar: React.FC<{
	shareUrl: string;
	embedCode: string;
	tweet: string;
	facebookQuote: string;
	facebookHashtag: string;
}> = ({ shareUrl, embedCode, tweet, facebookHashtag, facebookQuote }) => {
	const [copyStatus, setCopyStatus] = React.useState(false);
	const [showEmbed, setShowEmbed] = React.useState(false);
	const [showShare, setShowShare] = React.useState(false);
	const embedRef = React.useRef(null);
	const embedButtonRef = React.useRef(null);
	const textareaRef = React.useRef(null);
	const shareRef = React.useRef(null);

	useCaptureClickOutside(
		embedRef,
		() => {
			setShowEmbed(false);
		},
		// @ts-expect-error TS(2322): Type 'MutableRefObject<null>' is not assignable to... Remove this comment to see the full error message
		[embedButtonRef],
	);

	useCaptureClickOutside(shareRef, () => {
		setShowShare(false);
	});

	const copyToClipboard = (e: any) => {
		e.stopPropagation();
		// @ts-expect-error TS(2531): Object is possibly 'null'.
		textareaRef.current.select();
		document.execCommand('copy');
		setCopyStatus(true);
		setTimeout(() => {
			setCopyStatus(false);
		}, 1000);
	};

	return (
		<Wrapper>
			<Button
				ref={embedButtonRef}
				onClick={() => {
					setShowEmbed(c => !c);
				}}
			>
				{CODE} Embed
			</Button>
			<Embed ref={embedRef} show={showEmbed}>
				<EmbedTitle>
					Embed this table
					<span
						css={`
							cursor: pointer;
							float: right;
						`}
						onClick={() => {
							setShowEmbed(false);
						}}
					>
						{CLOSE}
					</span>
				</EmbedTitle>
				<EmbedDescription>
					To embed this table in your own website, copy the following
					HTML and paste it in the source code for your page:
				</EmbedDescription>
				<TextAreaWrapper>
					<TextArea ref={textareaRef} value={embedCode} />
					{copyStatus ? (
						<CopiedText>COPIED</CopiedText>
					) : (
						<CopyText onClick={copyToClipboard}>COPY</CopyText>
					)}
				</TextAreaWrapper>
			</Embed>
			<Button
				ref={shareRef}
				onClick={() => {
					setShowShare(c => !c);
				}}
			>
				{SHARE} Share
				<Share show={showShare}>
					<TwitterShareButton title={tweet} url={shareUrl}>
						{TWITTER}
					</TwitterShareButton>
					<FacebookShareButton
						quote={facebookQuote}
						hashtag={facebookHashtag}
						url={shareUrl}
					>
						{FACEBOOK}
					</FacebookShareButton>
				</Share>
			</Button>
		</Wrapper>
	);
};

export default ShareBar;
