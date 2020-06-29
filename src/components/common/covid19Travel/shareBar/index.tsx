import React from 'react';
import { TwitterShareButton, FacebookShareButton } from 'react-share';
import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { CODE, SHARE, TWITTER, FACEBOOK, CLOSE } from 'Assets/commonSvgs';
import {
	Wrapper,
	Button,
	Embed,
	EmbedTitle,
	EmbedDescription,
	TextAreaWrapper,
	TextArea,
	CopiedText,
	CopyText,
	Share,
} from './elements';

const ShareBar: React.FC<{
	shareUrl: string;
	embedCode: string;
	tweet: string;
	facebookQuote: string;
	facebookHashtags: string;
}> = ({ shareUrl, embedCode, tweet, facebookHashtags, facebookQuote }) => {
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
		[embedButtonRef],
	);

	useCaptureClickOutside(shareRef, () => {
		setShowShare(false);
	});

	const copyToClipboard = (e) => {
		e.stopPropagation();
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
					setShowEmbed((c) => !c);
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
					setShowShare((c) => !c);
				}}
			>
				{SHARE} Share
				<Share show={showShare}>
					<TwitterShareButton title={tweet} url={shareUrl}>
						{TWITTER}
					</TwitterShareButton>
					<FacebookShareButton
						quote={facebookQuote}
						hashtag={facebookHashtags}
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
