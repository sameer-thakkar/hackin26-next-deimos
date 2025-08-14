import React, { useState } from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Checkbox } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';
import DynamicObjectGenerator from 'Components/desktop/dynamicObjectGenerator';

import {
	decodeBiLink,
	defaultBiLinkConfig,
	encodeBiLink,
	getExpandedBiLinkObject,
	getMinifiedBiLinkObject,
} from 'Utils/biLinkHelperUtils';
import { copyTextToClipboard } from 'Utils/clipboardUtils';
import { isServer } from 'Utils/envUtils';
import HelmetUtilities from 'Utils/helmetUtils';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const CodeEditor = dynamic(() => import('Components/desktop/codeEditor'), {
	ssr: false,
});

/* Styled Components */
const HeadingText = styled.h1`
	font-size: 32px;
	font-family: ${fonts.GRAPHIK};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	color: ${colors.GREY['44']};
	margin-bottom: 0.4688rem;
`;

const MainContainer = styled.div`
	display: flex;
	flex: 1;
	justify-content: center;
	align-items: center;
	max-width: 75rem;
	margin: 1.5rem auto;
	flex-direction: column;
	position: relative;
`;

const ContentContainer = styled.div`
	display: flex;
	flex: 1;
	justify-content: center;
	align-items: center;
	width: 100%;
`;

const SectionWrapper = styled.div`
	flex: 2;
	display: flex;
	flex-direction: column;

	span {
		font-size: 16px;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['44']};
		margin-bottom: 0.3125rem;
		text-align: center;
	}

	&.editorSection {
		flex: 4.5;
	}
`;

const EditorContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;

	&.show-editor {
		height: 60vh;
		border: 1px solid ${colors.GREY.E2};

		.ace_editor,
		.ace_editor * {
			font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Droid Sans Mono',
				'Consolas', monospace !important;
			font-size: 16px !important;
			font-weight: 400 !important;
			letter-spacing: 0 !important;
		}
	}
`;

const ResultContainer = styled.div`
	display: flex;
	flex-direction: column;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.25rem;
	justify-content: center;
	align-items: center;
	height: 60vh;
`;

const GenerateButton = styled.div`
	flex: 1.5;
	display: flex;
	flex-direction: column;
`;

const ButtonWrapper = styled.div`
	margin: 1rem 1.5rem;
	height: 3rem;
	background: ${colors.PURPS};
	border-radius: 4px;
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;

	&.copyText {
		width: 10rem;
	}

	span {
		font-size: 16px;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		color: ${colors.WHITE};
	}
`;

const BiLinkResult = styled.div`
	height: calc(60vh - 5rem);
	width: 100%;

	.biLinkText {
		height: 100%;
		width: 100%;
		display: flex;
		justify-content: center;
		align-items: center;

		textarea {
			border: 1px solid ${colors.GREY.E2};
			width: 100%;
			word-break: break-all !important;
			margin: 1rem;
			padding: 1rem;
			word-wrap: normal !important;
			font-size: 16px;
			font-family: ${fonts.GRAPHIK};
			font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
			color: ${colors.GREY['44']};

			&::placeholder {
				color: ${colors.GREY['44']};
			}

			&:focus {
				outline: none;

				&::placeholder {
					color: ${colors.GREY['9F']};
				}
			}
		}
	}
`;

const LoadingText = styled.span`
	font-size: 16px;
	font-family: ${fonts.GRAPHIK};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	color: ${colors.GREY['44']};
`;

const UseEditorSection = styled.div`
	position: absolute;
	bottom: -1.875rem;
	left: 0;
	display: flex;
	align-items: center;

	label.useEditor {
		margin-left: 0.25rem;
		font-size: 0.8125rem;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['44']};
	}
`;

const getTitle = () => 'Headout BiLink Generator';

const BiLinkGenerator = () => {
	const [biLinkObjFromCodeEditor, setBiLinkObjFromCodeEditor] = useState('');
	const [biLinkFromCodeEditor, setBiLinkFromCodeEditor] = useState('');
	const [biLinkObj, setBiLinkObj] = useState(defaultBiLinkConfig);
	const [showEditor, setShowEditor] = useState(false);
	const [biLink, setBiLink] = useState('');
	const [isCodeEditorLoaded, setIsCodeEditorLoaded] = useState(false);

	const handleGenerateBiLink = () => {
		const inValidObjectError = () =>
			notify.show({
				text: 'This is not a valid object',
				type: 'error',
				timeout: 3000,
			});
		const emptyObjectError = () =>
			notify.show({
				text: 'Enter a object to encode',
				type: 'error',
				timeout: 3000,
			});
		const fieldMissingError = (message: any) =>
			notify.show({
				text: message,
				type: 'error',
				timeout: 3000,
			});
		const showSuccessfulGenerated = () =>
			notify.show({
				text: 'BiLink Generated Successfully',
				type: 'success',
				timeout: 3000,
			});

		if (biLinkObj && !showEditor) {
			try {
				const biLinkInfoObj = getMinifiedBiLinkObject(biLinkObj);
				if (
					typeof biLinkInfoObj === 'object' &&
					!Array.isArray(biLinkInfoObj)
				) {
					showSuccessfulGenerated();
					setBiLink(encodeBiLink(biLinkInfoObj, false));
				}
			} catch (e) {
				(e as any)?.message
					? fieldMissingError((e as any).message)
					: inValidObjectError();
			}
		} else if (biLinkObjFromCodeEditor && showEditor) {
			try {
				const biLinkInfoObj = JSON.parse(biLinkObjFromCodeEditor);
				if (
					typeof biLinkInfoObj === 'object' &&
					!Array.isArray(biLinkInfoObj)
				) {
					showSuccessfulGenerated();
					setBiLinkFromCodeEditor(encodeBiLink(biLinkInfoObj, true));
				}
			} catch (e) {
				inValidObjectError();
			}
		} else {
			emptyObjectError();
		}
	};

	const handleDecodeBiLinkObj = () => {
		const showSuccessfulGenerated = () =>
			notify.show({
				text: 'BiLink Decoded Successfully',
				type: 'success',
				timeout: 3000,
			});
		if (biLink && !showEditor) {
			showSuccessfulGenerated();
			setBiLinkObj(getExpandedBiLinkObject(decodeBiLink(biLink)));
		} else if (biLinkFromCodeEditor && showEditor) {
			showSuccessfulGenerated();
			setBiLinkObjFromCodeEditor(
				JSON.stringify(decodeBiLink(biLinkFromCodeEditor), null, '\t'),
			);
		} else {
			notify.show({
				text: 'Enter valid bi Link to decode',
				type: 'error',
				timeout: 3000,
			});
		}
	};

	const handleTextAreaChange = (e: any) => {
		showEditor
			? setBiLinkFromCodeEditor(e.target.value)
			: setBiLink(e.target.value);
	};

	const setBiLinkObject = (value: any) => setBiLinkObj(value);

	const handleShowEditor = () => {
		setShowEditor(prevVal => !prevVal);
	};

	return (
		<>
			{/* @ts-expect-error TS(2322): Type '{ title: string; isNoIndex: boolean; }' is n... Remove this comment to see the full error message */}
			<HelmetUtilities title={getTitle()} isNoIndex={true} />
			<MainContainer>
				<HeadingText>Bi Link Generator</HeadingText>
				<ContentContainer>
					<SectionWrapper className={'editorSection'}>
						<span>Enter the object here</span>
						<EditorContainer
							className={`${showEditor ? 'show-editor' : ''}`}
						>
							<Conditional if={!isServer() && showEditor}>
								<CodeEditor
									biLinkObj={biLinkObjFromCodeEditor}
									setBiLinkObj={setBiLinkObjFromCodeEditor}
									onLoad={() => setIsCodeEditorLoaded(true)}
								/>

								<Conditional if={!isCodeEditorLoaded}>
									<LoadingText>
										Loading Code Editor....
									</LoadingText>
								</Conditional>
							</Conditional>

							<Conditional if={!showEditor}>
								<DynamicObjectGenerator
									biLinkObject={biLinkObj}
									setBiLinkObject={setBiLinkObject}
								/>
							</Conditional>
						</EditorContainer>
					</SectionWrapper>
					<GenerateButton>
						<ButtonWrapper onClick={handleGenerateBiLink}>
							<span>Generate BiLink &#8594;</span>
						</ButtonWrapper>

						<ButtonWrapper onClick={handleDecodeBiLinkObj}>
							<span>&#8592; Decode BiLink</span>
						</ButtonWrapper>
					</GenerateButton>
					<SectionWrapper>
						<span>Bi-Link</span>
						<ResultContainer>
							<BiLinkResult>
								<div className={'biLinkText'}>
									<textarea
										name={'biLink'}
										value={
											showEditor
												? biLinkFromCodeEditor
												: biLink
										}
										onChange={handleTextAreaChange}
									/>
								</div>
							</BiLinkResult>
							<ButtonWrapper
								className={'copyText'}
								onClick={() =>
									copyTextToClipboard(
										showEditor
											? biLinkFromCodeEditor
											: biLink,
										'Bi Link copied!',
									)
								}
							>
								<span>Copy</span>
							</ButtonWrapper>
						</ResultContainer>
					</SectionWrapper>
				</ContentContainer>
				<UseEditorSection>
					<Checkbox
						onCheckedChange={handleShowEditor}
						id={'codeEditor'}
						size='small'
						variant='unstyled'
						hasCheckAnimation={false}
						defaultChecked={showEditor ? 'yes' : 'no'}
						css={{
							'#checkbox-box': {
								height: '0.8125rem',
								width: '0.8125rem',
							},
						}}
					/>
					<label htmlFor='codeEditor' className='useEditor'>
						Use Code Editor
					</label>
				</UseEditorSection>
			</MainContainer>
		</>
	);
};

export default BiLinkGenerator;
